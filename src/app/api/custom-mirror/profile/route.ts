import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { inspectRasterImageMagicBytes, isApprovedInstagramCdnUrl, mirrorLink } from "@/lib/instagram/url";
import { resolveInstagramWithWorker } from "@/lib/instagram/workerClient";
import { unstable_cache } from "next/cache";

async function readPublic(url: string, limit = 1600000, redirects = 2):Promise<Buffer> {
  const res = await fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(4500),
    headers: { "Accept-Language": "en-US" } });
  if (res.status >= 300 && res.status < 400 && redirects && isApprovedInstagramCdnUrl(url)) {
    const location = res.headers.get("location");
    const next = location && new URL(location,url).href;
    if (next && isApprovedInstagramCdnUrl(next)) return readPublic(next,limit,redirects-1);
  }
  if (!res.ok || !res.body) throw Error();
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) return Buffer.concat(chunks);
      size += value.length;
      if (size > limit) throw Error();
      chunks.push(value);
    }
  } finally { await reader.cancel(); }
}

async function metadata(url: string, username?:string) {
  const html = (await readPublic(url).catch(() => null))?.toString() || "";
  const result: Record<string,string> = {};
  for (const [tag] of html.matchAll(/<meta\s[^>]{1,5000}>/gi)) {
    const key = tag.match(/(?:property|name)\s*=\s*["'](?:og|twitter):(title|image|description|url)["']/i)?.[1].toLowerCase();
    const value = tag.match(/content\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (key && value) result[key] ??= value.replace(/&#(x[0-9a-f]+|\d+);/gi, (original,code:string)=>{
      const n = Number(code.replace(/^x/i,"0x"));
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : original;
    }).replaceAll("&amp;", "&");
  }
  if (username) {
    const canonical = html.match(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*\bhref=["']([^"']+)["']/i)?.[1];
    if (canonical) result.url ??= canonical;
    // Read only an explicitly identified account. A profile page can also
    // contain recommended accounts, authors of posts and unrelated images.
    for (const [,json] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const data = JSON.parse(json);
        const account = data["@type"] === "ProfilePage" ? data.mainEntity : data;
        if (!["Person","Organization"].includes(account?.["@type"])) continue;
        const owner = typeof account.url === "string" && mirrorLink(account.url);
        if (!owner || owner.post.ok || owner.username !== username.toLowerCase()) continue;
        const image = account.image?.contentUrl ?? account.image?.url ?? account.image;
        if (typeof image === "string" && isApprovedInstagramCdnUrl(image)) result.portrait = image;
      } catch { continue; }
    }
  }
  return result;
}

// Only use the account's own profile context, never an image from a post or suggestion.
async function embeddedAvatar(username:string) {
  try {
    const html = (await readPublic("https://www.instagram.com/"+username+"/embed/")).toString();
    for (const [,encoded] of html.matchAll(/"contextJSON"\s*:\s*("(?:[^"\\]|\\.)*")/g)) {
      try {
        const profile = JSON.parse(JSON.parse(encoded)).context;
        if (profile?.username?.toLowerCase() !== username.toLowerCase()) continue;
        const photo = await avatar(profile.profile_pic_url) || await avatar(profile.profile_pic_url_hd);
        if (photo) return photo;
      } catch { continue; }
    }
    return "";
  } catch { return ""; }
}

async function avatar(url?: string) {
  if (!url || !isApprovedInstagramCdnUrl(url)) return "";
  const bytes = await readPublic(url, 1000000).catch(() => null);
  const info = bytes && inspectRasterImageMagicBytes(bytes);
  return info && info.ext !== "gif" ? "data:"+info.mime+";base64,"+bytes.toString("base64") : "";
}

async function profilePhoto(username:string, page:Record<string,string>) {
  const key = username.toLowerCase();
  const canonical = page.url && mirrorLink(page.url);
  const owner = canonical && !canonical.post.ok ? canonical.username :
    page.title?.match(/\(@([\w.]+)\)/)?.[1] || page.title?.match(/@([\w.]+)/)?.[1] ||
    page.description?.match(/\(@([\w.]+)\)/)?.[1];
  const primaryUrl = owner?.toLowerCase() === key ? page.image : undefined;
  return await avatar(primaryUrl) || (page.portrait !== primaryUrl ? avatar(page.portrait) : "");
}

async function fetchPortrait(username:string) {
  const url = "https://www.instagram.com/"+username+"/";
  const page = await metadata(url,username);
  let logo = await profilePhoto(username,page) || await embeddedAvatar(username);
  if (!logo) {
    await new Promise(resolve=>setTimeout(resolve,350));
    logo = await profilePhoto(username,await metadata(url,username));
  }
  // Never persist an Instagram login page or an empty photo as a successful lookup.
  if (!logo) throw new Error("No public profile photo");
  return {logo, name:page.title?.includes("(@") ? page.title.split(" (@")[0].slice(0,40) : "", fetched:Date.now()};
}

const cachedPortrait = unstable_cache(fetchPortrait,["public-instagram-portrait-v2"],{revalidate:900});
const pending = new Map<string,ReturnType<typeof fetchPortrait>>();

function portraitFor(username:string) {
  const key = username.toLowerCase();
  const current = pending.get(key);
  if (current) return current;
  const lookup = process.env.NODE_ENV === "test" ? fetchPortrait : cachedPortrait;
  const request = lookup(key).then(result => {
    if (Date.now()-result.fetched > 3600000) return fetchPortrait(key);
    return result;
  }).finally(()=>pending.delete(key));
  pending.set(key,request);
  return request;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  if (!checkRateLimit("mirror-profile:"+ip, Date.now(), 25).allowed)
    return Response.json({error:"Please wait a minute before importing again."}, {status:429});
  const body = await req.json().catch(() => null);
  const raw = typeof body?.url === "string" ? body.url.trim() : "";
  const link = mirrorLink(raw);
  if (!link) return Response.json({error:"Paste an Instagram profile, post or reel link."},{status:422});
  const {post} = link;
  let username = link.username || "";
  const counts: Record<string,string> = {};
  if (post.ok) {
    const [worker, page] = await Promise.all([
      resolveInstagramWithWorker(post.canonicalUrl).catch(() => null),
      metadata(post.canonicalUrl)
    ]);
    username = worker?.username?.replace(/^@/, "") || post.username || page.description?.match(/^(?:[\d,.KMB]+ likes?,?\s*)?(?:[\d,.KMB]+ comments?\s*)?-?\s*@?([\w.]{1,30}) on /i)?.[1] || page.title?.match(/@([\w.]+)/)?.[1] || "";
    const fields: Record<string,unknown> = {...worker};
    for (const [label,key] of Object.entries({Likes:"like_count", Comments:"comment_count", Reposts:"repost_count", Shares:"share_count"})) {
      const value = fields[key] ?? (Array.isArray(fields[label.toLowerCase()]) ? null : fields[label.toLowerCase()]) ?? page.description?.match(new RegExp("([0-9][0-9.,]*[KMB]?)\\s+"+label+"?\\b","i"))?.[1];
      if (value != null && /^[0-9][0-9.,]*[KMB]?$/i.test(String(value))) counts[label] = String(value).replaceAll(",", "");
    }
  }
  if (!/^[\w.]{1,30}$/.test(username) || /^(p|reels?|share|tv|login|accounts|explore|stories|direct)$/i.test(username))
    return Response.json({error:"Couldn’t read this account. Try a public profile link."}, {status:422});
  const url = "https://www.instagram.com/"+username+"/";
  const result = await portraitFor(username).catch(()=>null);
  return Response.json({username, name:result?.name ?? "", logo:result?.logo ?? "",
    counts, url: post.ok ? post.canonicalUrl : url});
}
