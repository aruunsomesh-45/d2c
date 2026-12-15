import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { createWelcomeCoupon } from "@/lib/checkout/welcomeCoupon";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/notify";

vi.mock("@/lib/checkout/welcomeCoupon", () => ({ createWelcomeCoupon: vi.fn() }));
vi.mock("@/lib/whatsapp/notify", () => ({ sendWhatsAppTemplate: vi.fn() }));

const sheetsUrl = "https://sheets.example.test/contact-secret";
const fetchMock = vi.fn<typeof fetch>();
let ip = 0;
function request(overrides: Record<string, unknown> = {}) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "x-forwarded-for": `10.1.0.${++ip}` },
    body: JSON.stringify({ name: " Test Lead ", email: "TEST@example.com ", message: "Call +919876543210", ...overrides }),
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

it("saves normalized contact fields to Sheets before sending a notification", async () => {
  const response = await POST(request({ source: "custom-quote", subject: "x".repeat(160), message: "m".repeat(2100) }));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ success: true });
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe(sheetsUrl);
  expect(init?.method).toBe("POST");
  expect(JSON.parse(String(init?.body))).toEqual({
    timestamp: expect.any(String), name: "Test Lead", email: "test@example.com",
    subject: "x".repeat(150), message: "m".repeat(2000), source: "custom-quote",
  });
  expect(fetchMock.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(sendWhatsAppTemplate).mock.invocationCallOrder[0]);
});

it.each([true, false])("persists the welcome code selected for a popup submission (Shopify success: %s)", async (success) => {
  vi.stubEnv("WELCOME_COUPON_CODE", "FALLBACK10");
  if (success) vi.mocked(createWelcomeCoupon).mockResolvedValue("WELCOME10-ABCDEFGH");
  else vi.mocked(createWelcomeCoupon).mockRejectedValue(new Error("Shopify unavailable"));
  const couponCode = success ? "WELCOME10-ABCDEFGH" : "FALLBACK10";
  const response = await POST(request({ source: "lead-popup" }));
  expect(await response.json()).toMatchObject({ success: true, couponCode });
  expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({ couponCode });
  expect(sendWhatsAppTemplate).toHaveBeenCalledWith({ phone: "+919876543210", name: "Test Lead" });
});

it.each([true, false])("returns a generic retry response without notifying when Sheets fails (configured: %s)", async (configured) => {
  if (configured) fetchMock.mockRejectedValue(new Error(sheetsUrl));
  else vi.stubEnv("GOOGLE_SHEETS_WEBHOOK_URL", undefined);
  const response = await POST(request());
  expect(response.status).toBe(503);
  const json = await response.json();
  expect(json).not.toHaveProperty("success");
  expect(json.error).toMatch(/could not save/i);
  expect(json.error).not.toContain(sheetsUrl);
  expect(sendWhatsAppTemplate).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(configured ? 1 : 0);
});

it("rejects invalid email and ignores honeypot requests without saving", async () => {
  expect((await POST(request({ email: "invalid" }))).status).toBe(400);
  expect(await (await POST(request({ website: "http://bot" }))).json()).toEqual({ success: true });
  expect(fetchMock).not.toHaveBeenCalled();
});
