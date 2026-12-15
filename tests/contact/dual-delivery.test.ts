import { afterEach, expect, it, vi } from "vitest";
import { POST as contact } from "@/app/api/contact/route";
import { POST as enquiry } from "@/app/api/enquiry/route";

vi.mock("@/lib/whatsapp/notify", () => ({ sendWhatsAppTemplate: vi.fn().mockResolvedValue(undefined) }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it.each([
  ["contact", true, true],
  ["enquiry", true, true],
  ["contact", false, true],
  ["enquiry", true, false],
  ["contact", false, false],
] as const)("delivers %s with Sheets=%s and Shopify=%s", async (kind, sheets, shopify) => {
  const url = "https://fixture.test/sheet";
  vi.stubEnv("GOOGLE_SHEETS_WEBHOOK_URL", url);
  vi.stubEnv("SHOPIFY_CLIENT_ID", [kind, sheets, shopify].join("-"));
  vi.stubEnv("SHOPIFY_CLIENT_SECRET", "fixture");
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "fixture.myshopify.com");
  vi.spyOn(console, "error").mockImplementation(() => {});
  const calls: string[] = [];
  const bodies: Record<string, unknown>[] = [];
  vi.stubGlobal("fetch", async (endpoint: string, init: RequestInit) => {
    if (endpoint === url) {
      calls.push("sheet");
      bodies.push(JSON.parse(String(init.body)));
      return Response.json({ success: sheets });
    }
    if (endpoint.endsWith("/access_token")) {
      calls.push("token");
      return shopify ? Response.json({ access_token: "issued", expires_in: 86399 }) : new Response(null, { status: 401 });
    }
    const { query, variables } = JSON.parse(String(init.body));
    const operation = query.match(/mutation\s+(\w+)/)[1];
    calls.push(operation);
    if (operation === "customerSet") bodies.push(variables.input);
    return Response.json({ data: { [operation]: { customer: { id: "1" }, metaobject: { id: "2" }, userErrors: [] } } });
  });
  const response = await (kind === "contact" ? contact : enquiry)(new Request("http://localhost/api/" + kind, {
    method: "POST",
    headers: { "x-forwarded-for": "192.0.2.99" },
    body: JSON.stringify({
      name: "Test Lead", email: "lead@example.org", phone: "+919999900001",
      productPreference: "custom-mirrors", purchaseIntent: "ready-to-order",
      idempotencyKey: "3f2b7c1e-9a4d-4b8e-8f10-2c5d6e7f8a9b",
    }),
  }));
  expect(response.ok).toBe(sheets || shopify);
  expect(calls.sort()).toEqual((shopify ? ["sheet", "token", "customerSet", "tagsAdd", "metaobjectUpsert"] : ["sheet", "token"]).sort());
  for (const body of bodies) expect(body.email).toBe("lead@example.org");
});
