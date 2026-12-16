import "server-only";

export async function writeSheet(row: Record<string, unknown>) {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!url) throw new Error("Missing Sheets configuration");
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(row),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Sheets request failed");
  const body = (await response.text()).trim();
  if (body.startsWith("<")) throw new Error("Unexpected Sheets page");
  if (body.startsWith("{")) {
    const result = JSON.parse(body);
    if (result.error || result.success === false || result.ok === false || result.result === "error") {
      throw new Error("Sheets rejected submission");
    }
  }
}

// A partial save is accepted to avoid duplicate rows and vouchers on a customer retry.
export async function deliverLead(row: Record<string, unknown>, saveShopify: () => Promise<unknown>) {
  const [sheet, customer] = await Promise.allSettled([
    writeSheet(row),
    Promise.resolve().then(saveShopify),
  ]);
  const sheets = sheet.status === "fulfilled";
  const shopify = customer.status === "fulfilled";
  if (!sheets || !shopify) console.error("Incomplete lead delivery", { sheets, shopify });
  return { sheets, shopify };
}
