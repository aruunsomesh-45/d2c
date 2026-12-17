// Read Shopify's sectioned description as text only. Never render merchant HTML.
export function storeDetails(html = "") {
  const sections = new Map<string, string[]>();
  let heading = "";
  for (const [, tag, body] of html.matchAll(/<(h[2-4]|li|p)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const value = body.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ")
      .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&")
      .replace(/\s+/g, " ").trim();
    if (tag.toLowerCase().startsWith("h")) heading = value.toLowerCase();
    else if (value) sections.set(heading, [...(sections.get(heading) ?? []), value]);
  }
  const field = (label: string) => sections.get("product details")
    ?.find(line => line.toLowerCase().startsWith(label))?.slice(label.length).trim() || undefined;
  const [dimensions, material, ...finish] = sections.get("dimensions and material") ?? [];
  return {
    intro: sections.has("product details") ? sections.get("") : undefined,
    collection: field("collection:"), sku: field("sku:"), box: field("in the box:"),
    dimensions, material, finish: finish.join(" "),
    shipping: sections.get("shipping and returns")?.join(" "),
    care: sections.get("mounting and care")?.join(" "),
  };
}
