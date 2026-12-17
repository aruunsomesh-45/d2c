import { NextRequest, NextResponse } from "next/server";
import { verifyDesignAccessToken } from "@/lib/instagram/signing";
import { loadArtwork } from "@/lib/instagram/designStorage";
import {
  WorkerConfigError,
  WorkerRequestError,
} from "@/lib/instagram/workerClient";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ designId: string }> }
) {
  const { designId } = await params;
  const sig = req.nextUrl.searchParams.get("sig");

  if (!verifyDesignAccessToken(sig, designId)) {
    return NextResponse.json({ ok: false, error: "Invalid or expired design signature." }, { status: 403 });
  }

  try {
    const { bytes, info } = await loadArtwork(designId);
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": info.mime,
        "Content-Disposition": `inline; filename="${designId}.${info.ext}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    });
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
    return NextResponse.json({ ok: false, error: "Could not load saved design." }, { status: 502 });
  }
}
