import crypto from "node:crypto";
import type { InstagramPostKind } from "./url";

const DESIGN_ID_RE = /^des_[a-f0-9]{32}$/;
const POST_ID_RE = /^[A-Za-z0-9_-]{5,40}$/;

function getSigningSecret(): string | null {
  const s = process.env.INSTAFIX_DESIGN_SIGNING_SECRET?.trim();
  return s && s.length >= 32 ? s : null;
}

function timingSafeHmacMatch(payloadB64: string, sigB64: string, secret: string): boolean {
  const expected = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  const a = Buffer.from(sigB64);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export interface MediaProxyClaims {
  kind: InstagramPostKind;
  postId: string;
  mediaNum: number;
  exp: number;
}

export function createProxyMediaToken(
  input: { kind: InstagramPostKind; postId: string; mediaNum: number },
  ttlSeconds = 60 * 60
): string {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("INSTAFIX_DESIGN_SIGNING_SECRET must be at least 32 characters");
  }
  const payload = JSON.stringify({
    kind: input.kind,
    postId: input.postId,
    mediaNum: input.mediaNum,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
  const payloadB64 = Buffer.from(payload).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  return `${payloadB64}.${sig}`;
}

export function verifyProxyMediaToken(token: string | null | undefined): MediaProxyClaims | null {
  const secret = getSigningSecret();
  if (!secret || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64 || !timingSafeHmacMatch(payloadB64, sigB64, secret)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as Partial<MediaProxyClaims>;
    if (
      !parsed ||
      (parsed.kind !== "p" && parsed.kind !== "reel" && parsed.kind !== "reels" && parsed.kind !== "tv") ||
      typeof parsed.postId !== "string" ||
      !POST_ID_RE.test(parsed.postId) ||
      typeof parsed.mediaNum !== "number" ||
      !Number.isInteger(parsed.mediaNum) ||
      parsed.mediaNum < 1 ||
      parsed.mediaNum > 30 ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed as MediaProxyClaims;
  } catch {
    return null;
  }
}

export function createDesignAccessToken(designId: string, expiryDays = 365): string {
  if (!DESIGN_ID_RE.test(designId)) {
    throw new Error("Invalid designId format");
  }
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("INSTAFIX_DESIGN_SIGNING_SECRET must be at least 32 characters");
  }
  const payload = JSON.stringify({
    designId,
    scope: "print_design",
    exp: Math.floor(Date.now() / 1000) + expiryDays * 24 * 60 * 60,
  });
  const payloadB64 = Buffer.from(payload).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  return `${payloadB64}.${sig}`;
}

export function verifyDesignAccessToken(
  token: string | null | undefined,
  expectedDesignId: string
): boolean {
  const secret = getSigningSecret();
  if (!secret || !token || !DESIGN_ID_RE.test(expectedDesignId)) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64 || !timingSafeHmacMatch(payloadB64, sigB64, secret)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      designId?: unknown;
      scope?: unknown;
      exp?: unknown;
    };
    return (
      parsed.scope === "print_design" &&
      parsed.designId === expectedDesignId &&
      typeof parsed.exp === "number" &&
      parsed.exp >= Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

/**
 * Validates that a claimed design URL/path issued to the browser has an authentic HMAC signature
 * for its `des_...` ID before attaching it to a Shopify cart or paid order.
 */
export function isSignedDesignUrlValid(rawUrl: string): boolean {
  let u: URL;
  try {
    u = rawUrl.startsWith("/") ? new URL(rawUrl, "https://www.juztmirrors.in") : new URL(rawUrl);
  } catch {
    return false;
  }
  const match = u.pathname.match(/^\/api\/custom-mirror\/design\/(des_[a-f0-9]{32})$/);
  if (!match) return false;
  const sig = u.searchParams.get("sig");
  return verifyDesignAccessToken(sig, match[1]);
}
