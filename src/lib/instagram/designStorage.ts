import { randomBytes } from "node:crypto";
import { adminGraphql } from "@/lib/shopify/admin";
import { inspectRasterImageMagicBytes } from "./url";
import { fetchDesignFromWorker, uploadDesignToWorker, WorkerRequestError } from "./workerClient";

// Private app-installation metafields. One atomic write per design, including
// every chunk. The signed ID encodes the format version and chunk count.
const namespace = "jm_print_v1";
const prefix = "des_a17f01";
const chunkSize = 60000;
const maxChunks = 25;

export async function saveArtwork(input: Parameters<typeof uploadDesignToWorker>[0]) {
  if (process.env.MIRROR_STORAGE === "worker") return uploadDesignToWorker(input);
  const data = Buffer.from(input.fileBytes).toString("base64");
  const count = Math.ceil(data.length / chunkSize);
  if (!count || count > maxChunks) {
    throw new WorkerRequestError(413, "oversize", "This artwork is too large. Try a smaller profile photo.");
  }
  const designId = prefix + count.toString(16).padStart(2, "0") + randomBytes(12).toString("hex");
  const {currentAppInstallation} = await adminGraphql<{currentAppInstallation:{id:string}}>(
    "query MirrorOwner { currentAppInstallation { id } }", {});
  const fields = Array.from({length: count}, (_, i) => ({
    namespace, key: designId + "_" + i, ownerId: currentAppInstallation.id,
    type: "single_line_text_field", value: data.slice(i * chunkSize, (i+1) * chunkSize),
    compareDigest: null,
  }));
  const {metafieldsSet} = await adminGraphql<{metafieldsSet:{userErrors:unknown[],metafields:unknown[] | null}}>(
    `mutation SaveMirror($fields:[MetafieldsSetInput!]!) {
      metafieldsSet(metafields:$fields) { userErrors { code } metafields { key } }
    }`, {fields});
  if (metafieldsSet.userErrors.length || metafieldsSet.metafields?.length !== count)
    throw new Error("Shopify rejected artwork storage");
  return {designId, contentType:input.contentType, sizeBytes:input.fileBytes.length, createdAt:new Date().toISOString()};
}

export async function loadArtwork(id:string) {
  if (!id.startsWith(prefix)) return fetchDesignFromWorker(id);
  const count = parseInt(id.slice(prefix.length, prefix.length + 2),16);
  if (!/^des_[a-f0-9]{32}$/.test(id) || !count || count > maxChunks) throw new Error("Invalid artwork ID");
  const keys = Array.from({length:count}, (_,i) => "part"+i);
  const fields = keys.map((key,i) =>
    `${key}: metafield(namespace:"${namespace}", key:"${id}_${i}") { value }`).join("\n");
  const {currentAppInstallation: parts} = await adminGraphql<{
    currentAppInstallation:Record<string,{value:string}|null>
  }>(`query ReadMirror { currentAppInstallation { ${fields} } }`, {});
  if (keys.some(key => !parts[key]?.value))
    throw new WorkerRequestError(404,"missing","Saved artwork was not found.");
  const bytes = Buffer.from(keys.map(key => parts[key]!.value).join(""),"base64");
  const info = inspectRasterImageMagicBytes(bytes);
  if (!info || info.ext === "gif") throw new Error("Invalid saved artwork");
  return {bytes,info};
}
