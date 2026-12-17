import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { inspectRasterImageMagicBytes, isApprovedInstagramCdnUrl, parseInstagramUrl } from "@/lib/instagram/url";
import { resolveInstagramWithWorker } from "@/lib/instagram/workerClient";

async function readPublic(url: string, limit = 1600000) {
  const res = await fetch(url, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(4500),
    headers: { "Accept-Language": "en-US" } });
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

async function metadata(url: string) {
  const html = (await readPublic(url).catch(() => null))?.toString() || "";
  const result: Record<string,string> = {};
  for (const [tag] of html.matchAll(/<meta\s[^>]{1,5000}>/gi)) {
    const key = tag.match(/property=["']og:(title|image|description)["']/i)?.[1];
    const value = tag.match(/content=(["'])(.*?)\1/i)?.[2];
    if (key && value) result[key] = value.replaceAll("&amp;", "&").replaceAll("&#039;", "'").replaceAll("&#064;", "@");
  }
  return result;
}

// Only use the account's own profile context, never an image from a post or suggestion.
async function embeddedAvatar(username:string) {
  try {
    const html = (await readPublic("https://www.instagram.com/"+username+"/embed/")).toString();
    const encoded = html.match(/"contextJSON"\s*:\s*("(?:[^"\\]|\\.)*")/)?.[1];
    if (!encoded) return "";
    const profile = JSON.parse(JSON.parse(encoded)).context;
    if (profile?.username?.toLowerCase() !== username.toLowerCase()) return "";
    return await avatar(profile.profile_pic_url);
  } catch { return ""; }
}

async function avatar(url?: string) {
  if (!url || !isApprovedInstagramCdnUrl(url)) return "";
  const bytes = await readPublic(url, 1000000).catch(() => null);
  const info = bytes && inspectRasterImageMagicBytes(bytes);
  return info && info.ext !== "gif" ? "data:"+info.mime+";base64,"+bytes.toString("base64") : "";
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  if (!checkRateLimit("mirror-profile:"+ip, Date.now(), 25).allowed)
    return Response.json({error:"Please wait a minute before importing again."}, {status:429});
  const body = await req.json().catch(() => null);
  const raw = typeof body?.url === "string" ? body.url.trim() : "";
  const post = parseInstagramUrl(raw);
  const profile = raw.match(/^(?:(?:https:\/\/)?(?:www\.|m\.)?instagram\.com\/|@)?([a-z0-9_][a-z0-9._]{0,29})\/?(?:\?.*)?$/i);
  let username = profile?.[1] || "";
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
  const page = await metadata(url);
  const owner = page.title?.match(/@([\w.]+)/)?.[1];
  const primary = owner?.toLowerCase() === username.toLowerCase() ? await avatar(page.image) : "";
  const logo = primary || await embeddedAvatar(username);
  const name = page.title?.split(" (@")[0] || "";
  return Response.json({username, name: page.title?.includes("(@") ? name.slice(0,40) : "",
    logo, counts, url: post.ok ? post.canonicalUrl : url});
}
