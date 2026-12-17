import { inspectRasterImageMagicBytes, type InstagramPostKind, type RasterImageInfo } from "./url";

export interface WorkerResolveMediaItem {
  index: number;
  type: "image" | "video";
  width: number | null;
  height: number | null;
  hasImage: boolean;
}

export interface WorkerResolveResponse {
  ok: true;
  postId: string;
  kind: InstagramPostKind;
  canonicalUrl: string;
  username: string;
  caption: string;
  requestedIndex: number;
  source: "cache" | "merged" | "oembed" | "browser";
  browserRenderingEnabled: boolean;
  medias: WorkerResolveMediaItem[];
}

export interface WorkerSaveDesignResponse {
  ok: true;
  designId: string;
  contentType: string;
  ext: string;
  sizeBytes: number;
  createdAt: string;
}

export class WorkerConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkerConfigError";
  }
}

export class WorkerRequestError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "WorkerRequestError";
    this.status = status;
    this.code = code;
  }
}

function getWorkerConfig(): { baseUrl: string; secret: string } {
  const rawUrl = process.env.INSTAFIX_WORKER_URL?.trim();
  const secret = process.env.INSTAFIX_WORKER_SECRET?.trim();
  if (!rawUrl || !secret) {
    throw new WorkerConfigError(
      "Instagram media service is not configured on the server (missing INSTAFIX_WORKER_URL or INSTAFIX_WORKER_SECRET)."
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new WorkerConfigError("INSTAFIX_WORKER_URL is not a valid URL.");
  }

  const isLocal = parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
  if (isLocal && (process.env.NODE_ENV === "production" || process.env.VERCEL === "1")) {
    throw new WorkerConfigError("A hosted Instagram worker is required for this import.");
  }
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLocal)) {
    throw new WorkerConfigError("INSTAFIX_WORKER_URL must use HTTPS outside localhost.");
  }

  return { baseUrl: parsed.origin, secret };
}

export async function resolveInstagramWithWorker(instagramUrl: string): Promise<WorkerResolveResponse> {
  const { baseUrl, secret } = getWorkerConfig();
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/resolve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Worker-Secret": secret,
      },
      body: JSON.stringify({ url: instagramUrl }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new WorkerRequestError(
      502,
      "worker_unreachable",
      "Could not reach the Instagram extraction service. Please try uploading your image directly."
    );
  }

  const json = (await res.json().catch(() => null)) as
    | WorkerResolveResponse
    | { ok?: false; code?: string; error?: string }
    | null;

  if (!res.ok || !json || !json.ok) {
    const code = json && "code" in json && typeof json.code === "string" ? json.code : "resolve_failed";
    const msg =
      json && "error" in json && typeof json.error === "string"
        ? json.error
        : "Could not extract image from that Instagram link.";
    throw new WorkerRequestError(res.status || 422, code, msg);
  }

  return json;
}

export async function fetchWorkerMediaImage(params: {
  kind: InstagramPostKind;
  postId: string;
  mediaNum: number;
}): Promise<{ bytes: Uint8Array; info: RasterImageInfo }> {
  const { baseUrl, secret } = getWorkerConfig();
  let res: Response;
  try {
    res = await fetch(
      `${baseUrl}/api/media/${encodeURIComponent(params.kind)}/${encodeURIComponent(params.postId)}/${params.mediaNum}`,
      {
        method: "GET",
        headers: { "X-Worker-Secret": secret },
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      }
    );
  } catch {
    throw new WorkerRequestError(502, "worker_unreachable", "Could not download media preview from worker.");
  }

  if (!res.ok) {
    const errJson = (await res.json().catch(() => null)) as { code?: string; error?: string } | null;
    throw new WorkerRequestError(
      res.status,
      errJson?.code ?? "media_fetch_failed",
      errJson?.error ?? "Instagram image preview is unavailable or expired."
    );
  }

  const declared = (res.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
  if (declared.includes("text/html") || declared === "image/svg+xml" || (declared && !declared.startsWith("image/"))) {
    throw new WorkerRequestError(502, "html_response", "Instagram returned HTML instead of an image file.");
  }

  const bytes = new Uint8Array(await res.arrayBuffer());
  const info = inspectRasterImageMagicBytes(bytes);
  if (!info) {
    throw new WorkerRequestError(502, "invalid_image_bytes", "Image payload is missing a valid raster signature.");
  }

  return { bytes, info };
}

export async function uploadDesignToWorker(input: {
  fileBytes: Uint8Array;
  fileName: string;
  contentType: string;
  metadata: Record<string, unknown>;
}): Promise<WorkerSaveDesignResponse> {
  const { baseUrl, secret } = getWorkerConfig();
  const form = new FormData();
  const safeBuffer = new Uint8Array(input.fileBytes).buffer;
  form.append("file", new Blob([safeBuffer], { type: input.contentType }), input.fileName);
  form.append("metadata", JSON.stringify(input.metadata));

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/designs`, {
      method: "POST",
      headers: { "X-Worker-Secret": secret },
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new WorkerRequestError(
      502,
      "worker_unreachable",
      "Could not reach artwork storage service. Please try again."
    );
  }

  const json = (await res.json().catch(() => null)) as
    | WorkerSaveDesignResponse
    | { ok?: false; error?: string }
    | null;

  if (!res.ok || !json || !json.ok) {
    const msg =
      json && "error" in json && typeof json.error === "string" ? json.error : "Could not save custom mirror design.";
    throw new WorkerRequestError(res.status || 502, "design_save_failed", msg);
  }

  return json;
}

export async function fetchDesignFromWorker(designId: string): Promise<{ bytes: Uint8Array; info: RasterImageInfo }> {
  const { baseUrl, secret } = getWorkerConfig();
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/designs/${encodeURIComponent(designId)}`, {
      method: "GET",
      headers: { "X-Worker-Secret": secret },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new WorkerRequestError(502, "worker_unreachable", "Could not retrieve saved artwork.");
  }

  if (!res.ok) {
    throw new WorkerRequestError(res.status, "design_not_found", "Saved mirror artwork was not found.");
  }

  const bytes = new Uint8Array(await res.arrayBuffer());
  const info = inspectRasterImageMagicBytes(bytes);
  if (!info || (info.ext !== "png" && info.ext !== "jpg" && info.ext !== "webp")) {
    throw new WorkerRequestError(502, "invalid_image_bytes", "Stored design file failed format validation.");
  }

  return { bytes, info };
}
