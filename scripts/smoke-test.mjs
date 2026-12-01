// Smoke test: checks the main pages, product images, API guards and internal links.
// Usage: node scripts/smoke-test.mjs [baseUrl]   (default http://localhost:3000)
const BASE = process.argv[2] || "http://localhost:3000";
const results = [];
const record = (id, description, ok, notes = "") => results.push({ id, description, status: ok ? "PASS" : "FAIL", notes });

async function get(path) {
  const res = await fetch(new URL(path, BASE), { redirect: "manual", signal: AbortSignal.timeout(120000) });
  return { status: res.status, text: res.status < 400 ? await res.text() : "" };
}

const PAGES = ["/", "/collections/all", "/collections/the-custom-edit", "/collections/on-repeat-artist-edition", "/contact", "/checkout", "/pages/privacy-policy", "/pages/refund-policy", "/pages/shipping-policy", "/pages/terms-of-service"];

// 1. Pages load and show no fatal error
for (const p of PAGES) {
  try {
    const r = await get(p);
    const fatal = /Application error|Unhandled Runtime Error/i.test(r.text);
    record(`PAGE ${p}`, `GET ${p} returns 200 without a fatal error`, r.status === 200 && !fatal, `status ${r.status}`);
  } catch (e) {
    record(`PAGE ${p}`, `GET ${p}`, false, String(e.message || e));
  }
}

// 2. Product pages load, and their Shopify images are present
try {
  const list = await get("/");
  const handles = [...new Set([...list.text.matchAll(/\/products\/([a-z0-9-]+)/g)].map((m) => m[1]))].slice(0, 5);
  for (const h of handles) {
    const r = await get(`/products/${h}`);
    const hasImage = /cdn\.shopify\.com/.test(r.text);
    record(`PRODUCT ${h}`, `Product page loads with Shopify images`, r.status === 200 && hasImage, `status ${r.status}, shopify images: ${hasImage}`);
  }
  if (handles.length === 0) record("PRODUCT links", "Homepage links to at least one product", false, "no /products/ links found");
} catch (e) {
  record("PRODUCT links", "Homepage product links", false, String(e.message || e));
}

// 3. Unknown routes return 404, not a crash
const missing = await get("/products/this-product-does-not-exist-xyz");
record("404 product", "Missing product returns 404", missing.status === 404, `status ${missing.status}`);

// 4. API guards
async function post(path, body, headers = {}) {
  const res = await fetch(new URL(path, BASE), {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });
  return res.status;
}
record("API enquiry", "Empty enquiry is rejected (400)", (await post("/api/enquiry", {})) === 400);
record("API contact", "Contact without an email is rejected (400)", (await post("/api/contact", { name: "x" })) === 400);
record("API revalidate", "Revalidate without secret is rejected (401)", (await post("/api/revalidate", {})) === 401);
record("API webhook", "Unsigned Shopify webhook is rejected (401 or 503)", [401, 503].includes(await post("/api/webhooks/shopify/orders/paid", { id: 1 })));
record("API checkout", "Empty cart is rejected (400)", (await post("/api/checkout", { items: [] })) === 400);

// Summary
const pass = results.filter((r) => r.status === "PASS").length;
const fail = results.length - pass;
for (const r of results) console.log(`${r.status.padEnd(5)} ${r.id.padEnd(30)} ${r.description}  [${r.notes}]`);
console.log(`\nSMOKE: ${pass} passed, ${fail} failed, ${results.length} total`);
process.exitCode = fail > 0 ? 1 : 0;
