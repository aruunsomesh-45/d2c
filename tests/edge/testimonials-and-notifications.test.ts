import fs from "fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { shopifyFetch } from "@/lib/shopify/client";
import {
  classifyProductGroup, getAllActiveTestimonials, getTestimonialsForGroup, getTestimonialsForProduct, submitPendingReview,
} from "@/lib/testimonials/testimonialService";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/notify";
import type { ProductTestimonial } from "@/types/testimonial";

vi.mock("fs", () => ({ default: { existsSync: vi.fn(), readFileSync: vi.fn(), mkdirSync: vi.fn(), writeFileSync: vi.fn() } }));
vi.mock("@/lib/shopify/client", () => ({ shopifyFetch: vi.fn() }));

const local: ProductTestimonial = {
  id: "local", productReference: "convex-small", productGroup: "convex", reviewTitle: "Local review", reviewContent: "Looks good",
  verifiedPurchase: false, reviewDate: "2030-01-01", status: "active",
};
const payload = { productHandle: "convex-large", reviewTitle: " Great mirror ", reviewContent: " Great reflection ", customerName: " " };
const metaobject = (id: string, status: string, handle = "convex-large") => ({
  node: {
    id,
    fields: [
      { key: "product_reference", reference: { handle } },
      { key: "status", value: status },
      { key: "review_title", value: "Shopify review" },
    ],
  },
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(fs.existsSync).mockReturnValue(true);
  vi.mocked(fs.readFileSync).mockReturnValue(JSON.stringify([local, { ...local, id: "draft", status: "pending" }]));
  vi.mocked(shopifyFetch).mockResolvedValue({ data: { metaobjects: { edges: [metaobject("remote", "ACTIVE"), metaobject("remote-draft", "pending")] } } });
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each([["DIET-COKE", "diet-coke"], ["the-weeknd", "artistic"], ["custom-quote", "custom"], ["", "convex"]])(
  "classifies handle %s", (handle, group) => expect(classifyProductGroup(handle)).toBe(group),
);

it("merges active records, lets Shopify replace duplicate IDs, and prioritizes exact product matches", async () => {
  vi.mocked(shopifyFetch).mockResolvedValueOnce({
    data: { metaobjects: { edges: [metaobject("local", "active", "convex-small"), metaobject("remote-draft", "pending")] } },
  });
  await expect(getAllActiveTestimonials()).resolves.toMatchObject([{ id: "local", reviewTitle: "Shopify review" }]);
  const productReviews = await getTestimonialsForProduct("CONVEX-LARGE");
  expect(productReviews.map(({ id }) => id)).toEqual(["remote", "local"]);
  await expect(getTestimonialsForProduct("convex-large", 0)).resolves.toEqual([]);
  await expect(getTestimonialsForGroup("convex", 1)).resolves.toEqual([local]);
  await expect(getTestimonialsForGroup("artistic")).resolves.toEqual([]);
});

it("keeps local moderated records when Shopify fails and handles missing or corrupt local data", async () => {
  vi.mocked(shopifyFetch).mockRejectedValue(new Error("Insufficient scope"));
  await expect(getAllActiveTestimonials()).resolves.toEqual([local]);
  await expect(getTestimonialsForGroup("convex", 0)).resolves.toEqual([]);
  vi.mocked(fs.readFileSync).mockReturnValueOnce("invalid JSON");
  await expect(getAllActiveTestimonials()).resolves.toEqual([]);
  vi.mocked(fs.existsSync).mockReturnValueOnce(false);
  await expect(getTestimonialsForProduct("")).resolves.toEqual([]);
});

it("stores a review as pending and unverified, then surfaces filesystem failure with a safe message", async () => {
  const result = await submitPendingReview({ ...payload, ...{ status: "active", verifiedPurchase: true } });
  expect(result).toEqual({ success: true, id: expect.stringMatching(/^rev-/) });
  const saved = JSON.parse(String(vi.mocked(fs.writeFileSync).mock.calls[0][1]));
  expect(saved.at(-1)).toMatchObject({
    id: result.id, status: "pending", verifiedPurchase: false, reviewTitle: "Great mirror", reviewContent: "Great reflection",
  });
  expect(saved.at(-1)).not.toHaveProperty("customerName");
  vi.mocked(fs.writeFileSync).mockImplementationOnce(() => { throw new Error("private fixture path"); });
  await expect(submitPendingReview(payload)).rejects.toThrow(/^Unable to record review\. Please try again\.$/);
});

it("skips WhatsApp without configuration or a valid number and keeps the token in the request header", async () => {
  const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", request);
  vi.stubEnv("WHATSAPP_ACCESS_TOKEN", undefined);
  vi.stubEnv("WHATSAPP_PHONE_NUMBER_ID", "42");
  vi.stubEnv("WHATSAPP_TEMPLATE_NAME", undefined);
  await expect(sendWhatsAppTemplate({ phone: "9876543210" })).resolves.toBeUndefined();
  vi.stubEnv("WHATSAPP_ACCESS_TOKEN", "fixture-whatsapp-token");
  await sendWhatsAppTemplate({ phone: "123" });
  await sendWhatsAppTemplate({});
  expect(request).not.toHaveBeenCalled();
  await sendWhatsAppTemplate({ phone: "98765 43210" });
  expect(request.mock.calls[0][0]).toBe("https://graph.facebook.com/v21.0/42/messages");
  const init = request.mock.calls[0][1];
  expect(new Headers(init?.headers).get("authorization")).toBe("Bearer fixture-whatsapp-token");
  expect(JSON.parse(String(init?.body))).toEqual({
    messaging_product: "whatsapp", to: "919876543210", type: "template",
    template: { name: "hello_world", language: { code: "en" } },
  });
  request.mockResolvedValueOnce(new Response("fixture-whatsapp-token", { status: 503 }));
  await expect(sendWhatsAppTemplate({ phone: "+919876543210" })).resolves.toBeUndefined();
  expect(console.error).toHaveBeenLastCalledWith("WhatsApp template send failed:", 503);
  request.mockRejectedValueOnce(new Error("Network unavailable"));
  await expect(sendWhatsAppTemplate({ phone: "+919876543210" })).resolves.toBeUndefined();
});

it("queues serverless reviews for moderation without writing to the application filesystem", async () => {
  vi.stubEnv("VERCEL","1");
  vi.stubEnv("GOOGLE_SHEETS_WEBHOOK_URL","https://fixture.test/sheets");
  const send=vi.fn().mockResolvedValue(Response.json({success:true}));
  vi.stubGlobal("fetch",send);
  try {
    await submitPendingReview({productHandle:"mirror",reviewTitle:"=test",reviewContent:"Review text"});
    expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({source:"pending-review",subject:"'=test",status:"pending",verifiedPurchase:false});
    expect(fs.writeFileSync).not.toHaveBeenCalled();
  } finally { vi.unstubAllGlobals(); vi.unstubAllEnvs(); }
});
