import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST } from "@/app/api/contact/route";

const body = (over: Record<string, unknown> = {}) => ({
  name: "Test Lead",
  email: "test.lead@example.com",
  subject: "Custom Inquiry: Convex",
  message: "I'd like a 24-inch convex mirror for my hallway.",
  source: "custom-quote",
  website: "",
  ...over,
});

let ip = 0;
const req = (b: unknown) =>
  new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.1.0.${++ip}` },
    body: JSON.stringify(b),
  }) as never;

function fakeShopify(opts: { failEnquiry?: boolean } = {}) {
  const calls: { query: string; variables: Record<string, unknown> }[] = [];
  const fn = vi.fn(async (_url: string, init: RequestInit) => {
    const { query, variables } = JSON.parse(init.body as string);
    calls.push({ query, variables });
    if (query.includes("customerSet")) {
      return Response.json({ data: { customerSet: { customer: { id: "gid://shopify/Customer/5" }, userErrors: [] } } });
    }
    if (query.includes("tagsAdd")) return Response.json({ data: { tagsAdd: { userErrors: [] } } });
    if (query.includes("metaobjectUpsert")) {
      if (opts.failEnquiry) return new Response("busy", { status: 503 });
      return Response.json({ data: { metaobjectUpsert: { metaobject: { id: "gid://shopify/Metaobject/77" }, userErrors: [] } } });
    }
    return Response.json({ errors: [{ message: "unexpected" }] }, { status: 400 });
  });
  return { fn, calls };
}

beforeEach(() => {
  process.env.SHOPIFY_ADMIN_ACCESS_TOKEN = "admin-test";
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN = "example-test.myshopify.com";
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
});

describe("POST /api/contact saves the lead to Shopify", () => {
  it("creates the customer by email, tags them, and records the enquiry linked to them", async () => {
    const shop = fakeShopify();
    vi.stubGlobal("fetch", shop.fn);
    const res = await POST(req(body()));
    expect(res.status).toBe(200);
    expect((await res.json()).success).toBe(true);

    const customer = shop.calls.find((c) => c.query.includes("customerSet"))!;
    expect(customer.variables.identifier).toEqual({ email: "test.lead@example.com" });
    expect(customer.variables.input).not.toHaveProperty("emailMarketingConsent");

    expect(shop.calls.find((c) => c.query.includes("tagsAdd"))!.variables.tags).toEqual(["JUZT MIRRORS Lead"]);

    const enquiry = shop.calls.find((c) => c.query.includes("metaobjectUpsert"))!;
    expect(enquiry.variables.handle).toMatchObject({ type: "just_mirrors_enquiry" });
    const fields = (enquiry.variables.metaobject as { fields: { key: string; value: string }[] }).fields;
    const get = (k: string) => fields.find((f) => f.key === k)?.value;
    expect(get("customer_email")).toBe("test.lead@example.com");
    expect(get("customer_reference")).toBe("gid://shopify/Customer/5");
    expect(get("enquiry_subject")).toBe("Custom Inquiry: Convex");
    expect(get("enquiry_message")).toBe("I'd like a 24-inch convex mirror for my hallway.");
    expect(get("enquiry_source")).toBe("custom-quote");
    expect(get("enquiry_status")).toBe("new");
  });

  it("never reports success when the enquiry cannot be saved, and says so plainly", async () => {
    vi.stubGlobal("fetch", fakeShopify({ failEnquiry: true }).fn);
    const res = await POST(req(body()));
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.success).toBeUndefined();
    expect(json.error).toMatch(/could not save/i);
  });

  it("does not report success when Shopify is not configured", async () => {
    delete process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
    const shop = fakeShopify();
    vi.stubGlobal("fetch", shop.fn);
    const res = await POST(req(body()));
    expect(res.status).toBe(503);
    expect(shop.fn).not.toHaveBeenCalled();
  });

  it("rejects an invalid email before contacting Shopify", async () => {
    const shop = fakeShopify();
    vi.stubGlobal("fetch", shop.fn);
    const res = await POST(req(body({ email: "not-an-email" })));
    expect(res.status).toBe(400);
    expect(shop.fn).not.toHaveBeenCalled();
  });

  it("silently ignores a honeypot submission", async () => {
    const shop = fakeShopify();
    vi.stubGlobal("fetch", shop.fn);
    const res = await POST(req(body({ website: "http://bot" })));
    expect(res.status).toBe(200);
    expect(shop.fn).not.toHaveBeenCalled();
  });
});
