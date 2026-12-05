import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST } from "@/app/api/enquiry/route";

const KEY = "3f2b7c1e-9a4d-4b8e-8f10-2c5d6e7f8a9b";
const body = (over: Record<string, unknown> = {}) => ({
  name: "Test Lead",
  phone: "+919999900001",
  email: "",
  productPreference: "custom-mirrors",
  purchaseIntent: "ready-to-order",
  idempotencyKey: KEY,
  website: "",
  ...over,
});
let ipCounter = 0;
const req = (b: unknown) =>
  new Request("http://localhost/api/enquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.0.${++ipCounter}` },
    body: JSON.stringify(b),
  });

/** Fake Shopify: records each mutation and answers like the real API. */
function fakeShopify(opts: { failMetaobject?: boolean } = {}) {
  const calls: { query: string; variables: Record<string, unknown> }[] = [];
  const fn = vi.fn(async (_url: string, init: RequestInit) => {
    const { query, variables } = JSON.parse(init.body as string);
    calls.push({ query, variables });
    if (query.includes("customerSet")) {
      return Response.json({ data: { customerSet: { customer: { id: "gid://shopify/Customer/1" }, userErrors: [] } } });
    }
    if (query.includes("tagsAdd")) {
      return Response.json({ data: { tagsAdd: { userErrors: [] } } });
    }
    if (query.includes("metaobjectUpsert")) {
      if (opts.failMetaobject) return new Response("busy", { status: 503 });
      return Response.json({ data: { metaobjectUpsert: { metaobject: { id: "gid://shopify/Metaobject/9", handle: "enq" }, userErrors: [] } } });
    }
    return Response.json({ errors: [{ message: "unexpected" }] }, { status: 400 });
  });
  return { fn, calls };
}

beforeEach(() => {
  process.env.SHOPIFY_ADMIN_ACCESS_TOKEN = "test-token";
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN = "example-test.myshopify.com";
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
});

describe("POST /api/enquiry", () => {
  it("saves the customer and a new enquiry, then answers success", async () => {
    const shop = fakeShopify();
    vi.stubGlobal("fetch", shop.fn);
    const res = await POST(req(body()));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, enquiryId: "gid://shopify/Metaobject/9" });

    const customer = shop.calls.find((c) => c.query.includes("customerSet"))!;
    expect(customer.variables.identifier).toEqual({ phone: "+919999900001" });
    expect(customer.variables.input).not.toHaveProperty("emailMarketingConsent");
    expect(customer.variables.input).not.toHaveProperty("email");

    const tags = shop.calls.find((c) => c.query.includes("tagsAdd"))!;
    expect(tags.variables.tags).toEqual(["JUZT MIRRORS Lead"]);

    const enquiry = shop.calls.find((c) => c.query.includes("metaobjectUpsert"))!;
    expect(enquiry.variables.handle).toEqual({ type: "just_mirrors_enquiry", handle: `enq-${KEY}` });
    const fields = (enquiry.variables.metaobject as { fields: { key: string; value: string }[] }).fields;
    expect(fields.find((f) => f.key === "enquiry_status")?.value).toBe("new");
    expect(fields.find((f) => f.key === "customer_reference")?.value).toBe("gid://shopify/Customer/1");
  });

  it("does not answer success when the enquiry save fails, and says it is safe to retry", async () => {
    vi.stubGlobal("fetch", fakeShopify({ failMetaobject: true }).fn);
    const res = await POST(req(body()));
    expect(res.status).toBe(503);
    expect((await res.json()).ok).toBe(false);
  });

  it("rejects an invalid phone without calling Shopify", async () => {
    const shop = fakeShopify();
    vi.stubGlobal("fetch", shop.fn);
    const res = await POST(req(body({ phone: "12345" })));
    expect(res.status).toBe(400);
    expect(shop.fn).not.toHaveBeenCalled();
  });

  it("silently accepts a honeypot submission and saves nothing", async () => {
    const shop = fakeShopify();
    vi.stubGlobal("fetch", shop.fn);
    const res = await POST(req(body({ website: "http://bot" })));
    expect(res.status).toBe(200);
    expect(shop.fn).not.toHaveBeenCalled();
  });

  it("rate limits repeated submissions from one client", async () => {
    vi.stubGlobal("fetch", fakeShopify().fn);
    const ip = "10.9.9.9";
    const make = () =>
      new Request("http://localhost/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify(body({ idempotencyKey: crypto.randomUUID() })),
      });
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) statuses.push((await POST(make())).status);
    expect(statuses.slice(0, 5).every((s) => s === 200)).toBe(true);
    expect(statuses[5]).toBe(429);
  });

  it("refuses to run without Shopify Admin access", async () => {
    delete process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
    vi.stubGlobal("fetch", fakeShopify().fn);
    const res = await POST(req(body()));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });
});
