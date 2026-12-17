import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { inspectRasterImageMagicBytes } from "@/lib/instagram/url";
import { createDesignAccessToken } from "@/lib/instagram/signing";
import { saveArtwork } from "@/lib/instagram/designStorage";
import { recordGeneration } from "@/lib/instagram/records";
import {
  WorkerConfigError,
  WorkerRequestError,
} from "@/lib/instagram/workerClient";

export const dynamic = "force-dynamic";

const MAX_DESIGN_BYTES = 10 * 1024 * 1024;

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

function publicOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // fall through to request origin
    }
  }
  return new URL(req.url).origin;
}

export async function POST(req: Request) {
  const limit = checkRateLimit(`mirror-design:${clientIp(req)}`, Date.now(), 20);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many design uploads. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Expected multipart form upload." }, { status: 400 });
  }

  const rawFile = form.get("file");
  const uploaded =
    rawFile &&
    typeof rawFile === "object" &&
    "arrayBuffer" in rawFile &&
    typeof (rawFile as { arrayBuffer?: unknown }).arrayBuffer === "function"
      ? (rawFile as unknown as { size: number; arrayBuffer(): Promise<ArrayBuffer> })
      : null;

  if (!uploaded || uploaded.size === 0) {
    return NextResponse.json({ ok: false, error: "Custom mirror image file is required." }, { status: 400 });
  }
  if (uploaded.size > MAX_DESIGN_BYTES) {
    return NextResponse.json({ ok: false, error: "Image file must be 10 MB or smaller." }, { status: 413 });
  }

  const bytes = new Uint8Array(await uploaded.arrayBuffer());
  const info = inspectRasterImageMagicBytes(bytes);
  if (!info || (info.ext !== "png" && info.ext !== "jpg" && info.ext !== "webp")) {
    return NextResponse.json(
      { ok: false, error: "Only valid PNG, JPEG, or WebP images are supported." },
      { status: 415 }
    );
  }

  let metadata: Record<string, unknown> = {};
  const metaField = form.get("metadata");
  if (typeof metaField === "string" && metaField.length > 0 && metaField.length <= 8192) {
    try {
      const parsed = JSON.parse(metaField);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        metadata = parsed as Record<string, unknown>;
      }
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid design metadata JSON." }, { status: 400 });
    }
  }

  try {
    if ((process.env.INSTAFIX_DESIGN_SIGNING_SECRET?.trim().length ?? 0) < 32)
      throw new WorkerConfigError("Artwork signing is unavailable.");
    const saved = await saveArtwork({
      fileBytes: bytes,
      fileName: `mirror-design.${info.ext}`,
      contentType: info.mime,
      metadata,
    });

    const sig = createDesignAccessToken(saved.designId);
    const designPath = `/api/custom-mirror/design/${saved.designId}?sig=${encodeURIComponent(sig)}`;
    const designUrl = `${publicOrigin(req)}${designPath}`;
    const recorded = await recordGeneration(saved.designId, metadata);

    return NextResponse.json(
      {
        ok: true,
        recorded,
        designId: saved.designId,
        designPath,
        designUrl,
        contentType: saved.contentType,
        sizeBytes: saved.sizeBytes,
        createdAt: saved.createdAt,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof WorkerConfigError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 503 });
    }
    if (err instanceof WorkerRequestError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status >= 400 && err.status < 600 ? err.status : 502 }
      );
    }
    return NextResponse.json({ ok: false, error: "Could not save custom mirror design." }, { status: 502 });
  }
}
