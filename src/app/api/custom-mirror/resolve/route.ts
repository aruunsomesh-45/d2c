import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { parseInstagramUrl } from "@/lib/instagram/url";
import { createProxyMediaToken } from "@/lib/instagram/signing";
import {
  resolveInstagramWithWorker,
  WorkerConfigError,
  WorkerRequestError,
} from "@/lib/instagram/workerClient";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  const limit = checkRateLimit(`mirror-resolve:${clientIp(req)}`, Date.now(), 25);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, code: "rate_limited", error: "Too many extraction attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: { url?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, code: "invalid_url", error: "Invalid request JSON." }, { status: 400 });
  }

  const rawUrl = typeof body.url === "string" ? body.url : "";
  const parsed = parseInstagramUrl(rawUrl);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, code: parsed.code, error: parsed.message }, { status: 400 });
  }

  try {
    const resolved = await resolveInstagramWithWorker(rawUrl);
    const slides = resolved.medias
      .filter((m) => m.hasImage)
      .map((m) => {
        const token = createProxyMediaToken({
          kind: resolved.kind,
          postId: resolved.postId,
          mediaNum: m.index,
        });
        return {
          index: m.index,
          type: m.type,
          width: m.width,
          height: m.height,
          proxyUrl: `/api/custom-mirror/image?token=${encodeURIComponent(token)}`,
        };
      });

    if (slides.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          code: "private_or_unavailable",
          error: "No previewable image frame could be extracted from that post. Try uploading your image directly.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      ok: true,
      postId: resolved.postId,
      kind: resolved.kind,
      canonicalUrl: resolved.canonicalUrl,
      username: resolved.username,
      caption: resolved.caption,
      requestedIndex: resolved.requestedIndex,
      source: resolved.source,
      browserRenderingEnabled: resolved.browserRenderingEnabled,
      slides,
    });
  } catch (err) {
    if (err instanceof WorkerConfigError) {
      console.error("InstaFix config error:", err.message);
      return NextResponse.json({ ok: false, code: "config_error", error: err.message }, { status: 503 });
    }
    if (err instanceof WorkerRequestError) {
      return NextResponse.json(
        { ok: false, code: err.code, error: err.message },
        { status: err.status >= 400 && err.status < 600 ? err.status : 502 }
      );
    }
    return NextResponse.json(
      { ok: false, code: "upstream_error", error: "Could not extract Instagram post right now." },
      { status: 502 }
    );
  }
}
