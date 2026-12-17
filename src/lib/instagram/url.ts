const APPROVED_CDN_SUFFIXES = [".cdninstagram.com", ".fbcdn.net"] as const;
const APPROVED_CDN_EXACT = new Set(["cdninstagram.com", "fbcdn.net"]);

const RESERVED_SLUGS = new Set([
  "about",
  "accounts",
  "api",
  "developer",
  "direct",
  "explore",
  "legal",
  "login",
  "p",
  "reel",
  "reels",
  "share",
  "stories",
  "tv",
]);

export type InstagramPostKind = "p" | "reel" | "reels" | "tv";

export type ParsedInstagramUrl =
  | {
      ok: true;
      postID: string;
      kind: InstagramPostKind;
      urlShape: "post" | "reel" | "reels" | "tv" | "story" | "share_reel";
      imgIndex?: number;
      username?: string;
      canonicalUrl: string;
    }
  | { ok: false; code: "invalid_url" | "unsupported_url"; message: string };

function isIpLiteralOrLocal(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === "localhost" || lower.endsWith(".local") || lower.endsWith(".internal")) {
    return true;
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(lower)) return true;
  if (lower.startsWith("[") || lower.includes(":")) return true;
  return false;
}

export function isApprovedInstagramCdnUrl(rawUrl: string): boolean {
  let u: URL;
  try {
    u = new URL(rawUrl);
  } catch {
    return false;
  }
  if (u.protocol !== "https:") return false;
  if (u.username !== "" || u.password !== "") return false;
  if (u.port !== "" && u.port !== "443") return false;

  const host = u.hostname.toLowerCase().replace(/\.+$/, "");
  if (!host || isIpLiteralOrLocal(host)) return false;

  if (APPROVED_CDN_EXACT.has(host)) return true;
  return APPROVED_CDN_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

export function mirrorLink(value: string) {
  const url = value.trim().replace(/^(?=(?:www\.|m\.)?instagram\.com\/)/i,"https://");
  if (!/^https:\/\/(?:www\.|m\.)?instagram\.com\//i.test(url)) return null;
  const post = parseInstagramUrl(url);
  if (post.ok) return {url, post, username:post.username};
  const match = url.match(/^https:\/\/(?:www\.|m\.)?instagram\.com\/(?:_u\/)?([a-z0-9_][a-z0-9._]{0,29})(?:\/(?:reels|tagged))?\/?(?:[?#].*)?$/i);
  const username = match?.[1]?.toLowerCase();
  if (!username || RESERVED_SLUGS.has(username) || username.includes("..") || username.endsWith(".")) return null;
  return {url:"https://www.instagram.com/"+username+"/", post, username};
}

export function parseInstagramUrl(rawUrl: string): ParsedInstagramUrl {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "invalid_url",
      message: "Paste an Instagram post, carousel, or reel URL.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      code: "invalid_url",
      message: "Enter a full URL starting with https://www.instagram.com/...",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false,
      code: "invalid_url",
      message: "Only HTTPS Instagram links are accepted.",
    };
  }
  if (parsed.username !== "" || parsed.password !== "") {
    return { ok: false, code: "invalid_url", message: "Invalid Instagram URL credentials." };
  }
  if (parsed.port !== "" && parsed.port !== "443") {
    return { ok: false, code: "invalid_url", message: "Unsupported port in Instagram URL." };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");
  if (!host || isIpLiteralOrLocal(host)) {
    return { ok: false, code: "invalid_url", message: "Unsupported Instagram host." };
  }
  if (host !== "instagram.com" && host !== "www.instagram.com" && host !== "m.instagram.com") {
    return {
      ok: false,
      code: "invalid_url",
      message: "Only instagram.com links are supported here.",
    };
  }

  const parts = parsed.pathname.split("/").filter(Boolean);
  const imgIndexRaw = parsed.searchParams.get("img_index");
  let imgIndex: number | undefined;
  if (imgIndexRaw && /^\d+$/.test(imgIndexRaw)) {
    const n = Number.parseInt(imgIndexRaw, 10);
    if (n >= 1 && n <= 30) imgIndex = n;
  }

  if (parts[0] === "share" && (parts[1] === "reel" || parts[1] === "p") && parts[2]) {
    if (!/^[A-Za-z0-9_-]{4,64}$/.test(parts[2])) {
      return { ok: false, code: "invalid_url", message: "Invalid Instagram share link." };
    }
    return {
      ok: true,
      postID: parts[2],
      kind: "reel",
      urlShape: "share_reel",
      imgIndex,
      canonicalUrl: `https://www.instagram.com/share/${parts[1]}/${parts[2]}/`,
    };
  }

  if (parts[0] === "stories" && parts[1] && parts[2]) {
    if (!/^\d{6,32}$/.test(parts[2])) {
      return { ok: false, code: "unsupported_url", message: "Invalid Instagram story URL." };
    }
    return {
      ok: true,
      postID: parts[2],
      kind: "p",
      urlShape: "story",
      username: parts[1],
      canonicalUrl: `https://www.instagram.com/stories/${encodeURIComponent(parts[1])}/${parts[2]}/`,
    };
  }

  let shape: "p" | "reel" | "reels" | "tv" | undefined;
  let postID: string | undefined;
  let username: string | undefined;

  if ((parts[0] === "p" || parts[0] === "reel" || parts[0] === "reels" || parts[0] === "tv") && parts[1]) {
    shape = parts[0];
    postID = parts[1];
  } else if (
    parts[0] &&
    (parts[1] === "p" || parts[1] === "reel" || parts[1] === "reels") &&
    parts[2] &&
    !RESERVED_SLUGS.has(parts[0].toLowerCase())
  ) {
    username = parts[0];
    shape = parts[1];
    postID = parts[2];
  }

  if (!shape || !postID) {
    return {
      ok: false,
      code: "unsupported_url",
      message: "Paste a specific Instagram post (/p/...), carousel, or reel (/reel/...) link — profile pages aren't supported.",
    };
  }

  if (!/^[A-Za-z0-9_-]{5,40}$/.test(postID) || RESERVED_SLUGS.has(postID.toLowerCase())) {
    return { ok: false, code: "invalid_url", message: "Invalid Instagram post shortcode." };
  }

  const kind: InstagramPostKind = shape === "p" ? "p" : shape === "tv" ? "tv" : shape === "reels" ? "reels" : "reel";
  return {
    ok: true,
    postID,
    kind,
    urlShape: shape === "p" ? "post" : shape,
    username,
    imgIndex,
    canonicalUrl: `https://www.instagram.com/${shape === "reels" ? "reel" : shape}/${postID}/`,
  };
}

export interface RasterImageInfo {
  mime: "image/png" | "image/jpeg" | "image/webp" | "image/gif";
  ext: "png" | "jpg" | "webp" | "gif";
}

function startsWithAscii(bytes: Uint8Array, ascii: string): boolean {
  if (bytes.length < ascii.length) return false;
  for (let i = 0; i < ascii.length; i++) {
    if (bytes[i] !== ascii.charCodeAt(i)) return false;
  }
  return true;
}

export function inspectRasterImageMagicBytes(bytes: Uint8Array): RasterImageInfo | null {
  if (bytes.length < 12) return null;

  const head = new TextDecoder().decode(bytes.slice(0, 64)).trimStart().toLowerCase();
  if (
    head.startsWith("<!doctype") ||
    head.startsWith("<html") ||
    head.startsWith("<svg") ||
    head.startsWith("<?xml") ||
    head.startsWith("<script")
  ) {
    return null;
  }

  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { mime: "image/png", ext: "png" };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (startsWithAscii(bytes, "RIFF") && startsWithAscii(bytes.subarray(8, 12), "WEBP")) {
    return { mime: "image/webp", ext: "webp" };
  }
  if (startsWithAscii(bytes, "GIF8")) {
    return { mime: "image/gif", ext: "gif" };
  }
  return null;
}
