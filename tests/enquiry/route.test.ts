import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/enquiry/route";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/notify";

vi.mock("@/lib/whatsapp/notify", () => ({ sendWhatsAppTemplate: vi.fn() }));

const key = "3f2b7c1e-9a4d-4b8e-8f10-2c5d6e7f8a9b";
const sheetsUrl = "https://sheets.example.test/enquiry-secret";
const fetchMock = vi.fn<typeof fetch>();
let ipCounter = 0;
function request(overrides: Record<string, unknown> = {}, ip = `10.0.0.${++ipCounter}`) {
  return new Request("http://localhost/api/enquiry", {
    method: "POST",
    headers: { "x-forwarded-for": ip },
    body: JSON.stringify({
      name: "Test Lead", phone: "+919999900001", email: "", productPreference: "custom-mirrors",
      purchaseIntent: "ready-to-order", idempotencyKey: key, website: "", ...overrides,
    }),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("SHOPIFY_CLIENT_ID", undefined);
  vi.stubEnv("SHOPIFY_CLIENT_SECRET", undefined);
  vi.stubEnv("GOOGLE_SHEETS_WEBHOOK_URL", sheetsUrl);
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("saves validated enquiry fields to Sheets and returns the supplied enquiry reference", async () => {
  const response = await POST(request());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true, enquiryId: key });
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe(sheetsUrl);
  expect(init?.method).toBe("POST");
  expect(JSON.parse(String(init?.body))).toEqual({
    timestamp: expect.any(String), name: "Test Lead", phone: "+919999900001", email: null,
    productPreference: "custom-mirrors", purchaseIntent: "ready-to-order", source: "enquiry-form",
  });
  expect(sendWhatsAppTemplate).toHaveBeenCalledWith({ phone: "+919999900001", name: "Test Lead" });
});

it("fails closed when Sheets credentials are missing", async () => {
  vi.stubEnv("GOOGLE_SHEETS_WEBHOOK_URL", undefined);
  const response = await POST(request());
  expect(response.status).toBe(503);
  expect(await response.json()).toMatchObject({ ok: false });
  expect(fetchMock).not.toHaveBeenCalled();
});

it("maps upstream failures to a generic retry response and skips notification", async () => {
  fetchMock.mockResolvedValue(new Response(sheetsUrl, { status: 503 }));
  const response = await POST(request());
  expect(response.status).toBe(502);
  const body = await response.json();
  expect(body.ok).toBe(false);
  expect(body.error).toMatch(/try again/i);
  expect(body.error).not.toContain(sheetsUrl);
  expect(sendWhatsAppTemplate).not.toHaveBeenCalled();
});

it("rejects an invalid phone and ignores a honeypot before calling Sheets", async () => {
  expect((await POST(request({ phone: "12345" }))).status).toBe(400);
  expect(await (await POST(request({ website: "http://bot" }))).json()).toEqual({ ok: true });
  expect(fetchMock).not.toHaveBeenCalled();
});

it("blocks the sixth submission from one client and supplies a retry delay", async () => {
  for (let i = 0; i < 5; i++) expect((await POST(request({}, "10.9.9.9"))).status).toBe(200);
  const response = await POST(request({}, "10.9.9.9"));
  expect(response.status).toBe(429);
  expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0);
  expect(fetchMock).toHaveBeenCalledTimes(5);
  expect((await POST(request())).status).toBe(200);
});
