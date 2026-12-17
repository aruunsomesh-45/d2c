import { NextRequest, NextResponse } from "next/server";
import { verifyProxyMediaToken } from "@/lib/instagram/signing";
import {
  fetchWorkerMediaImage,
  WorkerConfigError,
  WorkerRequestError,
} from "@/lib/instagram/workerClient";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  const claims = verifyProxyMediaToken(token);
  if (!claims) {
    return NextResponse.json({ ok: false, error: "Invalid or expired media token." }, { status: 403 });
  }

  try {
    const { bytes, info } = await fetchWorkerMediaImage({
      kind: claims.kind,
      postId: claims.postId,
      mediaNum: claims.mediaNum,
    });

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": info.mime,
        "X-Content-Type-Options": "nosniff",
        "Cross-Origin-Resource-Policy": "same-origin",
        "Cache-Control": "private, max-age=1800",
      },
    });
  } catch (err) {
    if (err instanceof WorkerConfigError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 503 });
    }
    if (err instanceof WorkerRequestError) {
      return NextResponse.json(
        { ok: false, code: err.code, error: err.message },
        { status: err.status >= 400 && err.status < 600 ? err.status : 502 }
      );
    }
    return NextResponse.json({ ok: false, error: "Could not load extracted image." }, { status: 502 });
  }
}
