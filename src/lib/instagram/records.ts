import { writeSheet } from "@/lib/contact/delivery";
import { parseInstagramUrl } from "./url";

export function generationRow(designId:string, metadata:Record<string,unknown>) {
  const handle = typeof metadata.handle === "string" ? metadata.handle.replace(/^@/,"") : "";
  const consent = metadata.followUp === true && /^[a-z0-9_][a-z0-9._]{0,29}$/i.test(handle);
  const post = parseInstagramUrl(typeof metadata.instagramUrl === "string" ? metadata.instagramUrl : "");
  const url = consent ? (post.ok ? post.canonicalUrl : "https://www.instagram.com/"+handle+"/") : "";
  return {
    source:"instagram-generated", status:"generated", timestamp:new Date().toISOString(),
    designId, idempotencyKey:"generated-"+designId, followUp:consent,
    name:consent ? handle : "Anonymous", instagramHandle:consent ? handle : "", instagramUrl:url,
    subject:"Instagram mirror generated",
    message:[designId, consent ? "Instagram follow-up requested" : "No follow-up", url].filter(Boolean).join(" | "),
  };
}

export async function recordGeneration(designId:string, metadata:Record<string,unknown>) {
  const row = generationRow(designId,metadata);
  try {
    const url = process.env.GOOGLE_MIRRORS_WEBHOOK_URL;
    if (url) {
      const secret = process.env.GOOGLE_ORDERS_SECRET;
      if (!secret) throw new Error("Missing Sheets secret");
      const response = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...row,secret}),cache:"no-store",signal:AbortSignal.timeout(12000)});
      if (!response.ok || (await response.json()).ok !== true) throw new Error("Sheets did not confirm");
    } else {
      await writeSheet(row);
    }
    return true;
  } catch {
    console.error("Instagram generation sheet delivery failed", designId);
    return false;
  }
}
