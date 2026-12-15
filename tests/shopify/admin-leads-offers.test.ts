import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { saveContactLead } from "@/lib/contact/lead";
import { createEnquiryRecord, upsertLeadCustomer } from "@/lib/enquiry/shopifyLead";
import { validateEnquiry } from "@/lib/enquiry/validate";
import { normaliseDiscountCode } from "@/lib/checkout/discount";
import { createWelcomeCoupon, newWelcomeCode } from "@/lib/checkout/welcomeCoupon";
import { GET as offersRoute } from "@/app/api/offers/route";
import { isPublicCode, listPublicOffers } from "@/lib/checkout/publicOffers";

const token = "fixture-admin-token";
const customerId = "gid://shopify/Customer/5";
const enquiryId = "gid://shopify/Metaobject/7";
const lead = { name: " Asha Rao ", email: "asha@example.test", subject: "", message: "", source: "website-contact" };
const validated = validateEnquiry({
  name: "Asha", phone: "+919876543210", email: "", productPreference: "custom-mirrors",
  purchaseIntent: "ready-to-order", idempotencyKey: "3f2b7c1e-9a4d-4b8e-8f10-2c5d6e7f8a9b",
});
if (!validated.ok) throw new Error("Invalid enquiry fixture");
const enquiry = validated.value;
const at = new Date("2030-01-01T00:00:00Z");
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const reply = (data: unknown) => Response.json({ data });
const variables = (index: number) => JSON.parse(String(fetchMock.mock.calls[index][1].body)).variables;
const customer = () => reply({ customerSet: { customer: { id: customerId }, userErrors: [] } });
const tag = () => reply({ tagsAdd: { userErrors: [] } });
const record = () => reply({ metaobjectUpsert: { metaobject: { id: enquiryId }, userErrors: [] } });

it("lists eligible codes across Shopify pages without exposing private ones", async () => {
  vi.useFakeTimers({ now: new Date("2029-01-01") });
  const id = "gid://shopify/DiscountCodeNode/10";
  const publicDiscount = (code: string, next?: string) => ({
    title: "Public: Store offer", status: "ACTIVE",
    codes: { nodes: [{ code }], pageInfo: { hasNextPage: Boolean(next), endCursor: next ?? null } },
  });
  fetchMock
    .mockResolvedValueOnce(reply({ codeDiscountNodes: {
      nodes: [{ id, codeDiscount: publicDiscount("ONE10", "codes-after") }],
      pageInfo: { hasNextPage: true, endCursor: "discounts-after" },
    } }))
    .mockResolvedValueOnce(reply({ codeDiscountNode: { codeDiscount: publicDiscount("TWO10") } }))
    .mockResolvedValueOnce(reply({ codeDiscountNodes: { nodes: [
      { codeDiscount: publicDiscount("THREE10") },
      { codeDiscount: { ...publicDiscount("SECRET10"), title: "Private welcome" } },
    ] } }));

  expect((await listPublicOffers()).map(({ code }) => code)).toEqual(["ONE10", "TWO10", "THREE10"]);
  expect(variables(1)).toEqual({ id, after: "codes-after" });
  expect(variables(2)).toEqual({ after: "discounts-after" });
});

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "fixtures.myshopify.com");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("writes a contact lead scoped to the customer email without setting marketing consent", async () => {
  fetchMock.mockResolvedValueOnce(customer()).mockResolvedValueOnce(tag()).mockResolvedValueOnce(record());
  expect(await saveContactLead(lead, fetchMock)).toEqual({ customerId, enquiryId });
  expect(variables(0)).toEqual({ identifier: { email: lead.email }, input: { email: lead.email, firstName: "Asha", lastName: "Rao" } });
  expect(variables(1)).toEqual({ id: customerId, tags: ["JUZT MIRRORS Lead"] });
  expect(variables(2)).toMatchObject({
    handle: { type: "just_mirrors_enquiry", handle: expect.stringMatching(/^contact-/) },
    metaobject: { fields: expect.arrayContaining([{ key: "customer_reference", value: customerId }, { key: "enquiry_message", value: "" }]) },
  });
  expect(fetchMock.mock.calls[0][0]).toMatch(/^https:\/\/fixtures\.myshopify\.com\/admin\/api\//);
  expect(new Headers(fetchMock.mock.calls[0][1].headers).get("x-shopify-access-token")).toBe(token);
  expect(JSON.stringify(variables(0))).not.toContain(token);
});

it("stops a contact write on a customer error, and preserves transient failure classification", async () => {
  fetchMock.mockResolvedValueOnce(reply({ customerSet: { customer: null, userErrors: [{ message: "Invalid email" }] } }));
  await expect(saveContactLead({ ...lead, email: "" }, fetchMock)).rejects.toThrow("Customer save failed: Invalid email");
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fetchMock.mockResolvedValueOnce(customer()).mockResolvedValueOnce(tag()).mockResolvedValueOnce(new Response(token, { status: 503 }));
  await expect(saveContactLead(lead, fetchMock)).rejects.toMatchObject({
    retryable: true, message: "Shopify temporarily unavailable (503)",
  });
});

it("scopes enquiry customer upserts to phone and omits empty email and marketing fields", async () => {
  fetchMock.mockResolvedValueOnce(customer()).mockResolvedValueOnce(tag());
  await expect(upsertLeadCustomer(enquiry, fetchMock)).resolves.toBe(customerId);
  expect(variables(0)).toEqual({ identifier: { phone: enquiry.phone }, input: { firstName: "Asha", phone: enquiry.phone } });
  expect(variables(1)).toEqual({ id: customerId, tags: ["JUZT MIRRORS Lead"] });
  fetchMock.mockResolvedValueOnce(customer()).mockResolvedValueOnce(reply({ tagsAdd: { userErrors: [{ message: "Denied" }] } }));
  await expect(upsertLeadCustomer(enquiry, fetchMock)).rejects.toThrow("Lead tag failed: Denied");
});

it("reuses an enquiry record handle on replay and surfaces a rejected write", async () => {
  fetchMock.mockResolvedValueOnce(record()).mockResolvedValueOnce(record());
  await expect(createEnquiryRecord(enquiry, customerId, at, fetchMock)).resolves.toBe(enquiryId);
  await expect(createEnquiryRecord(enquiry, customerId, at, fetchMock)).resolves.toBe(enquiryId);
  expect(variables(0)).toEqual(variables(1));
  expect(variables(0)).toMatchObject({
    handle: { type: "just_mirrors_enquiry", handle: `enq-${enquiry.idempotencyKey}` },
    metaobject: { fields: expect.arrayContaining([
      { key: "customer_email", value: "" }, { key: "customer_reference", value: customerId },
      { key: "submission_date", value: at.toISOString() },
    ]) },
  });
  fetchMock.mockResolvedValueOnce(reply({ metaobjectUpsert: { metaobject: null, userErrors: [] } }));
  await expect(createEnquiryRecord(enquiry, customerId, at, fetchMock)).rejects.toThrow("Enquiry save failed");
});

it("generates checkout-compatible welcome codes without ambiguous suffix characters", () => {
  for (let i = 0; i < 16; i++) {
    const code = newWelcomeCode();
    expect(code).toMatch(/^WELCOME10-[A-HJ-NP-Z2-9]{8}$/);
    expect(normaliseDiscountCode(code)).toBe(code);
  }
});

it("returns a welcome code only after Shopify confirms its one-time discount", async () => {
  fetchMock.mockResolvedValueOnce(reply({ discountCodeBasicCreate: { codeDiscountNode: { id: "discount" }, userErrors: [] } }));
  const code = await createWelcomeCoupon();
  expect(variables(0)).toMatchObject({
    basicCodeDiscount: { code, usageLimit: 1, appliesOncePerCustomer: true, customerGets: { value: { percentage: 0.1 } } },
  });
  fetchMock.mockResolvedValueOnce(reply({ discountCodeBasicCreate: { codeDiscountNode: null, userErrors: [{ message: "Duplicate" }] } }));
  await expect(createWelcomeCoupon()).rejects.toThrow("Voucher not created: Duplicate");
  fetchMock.mockResolvedValueOnce(new Response(token, { status: 429 }));
  await expect(createWelcomeCoupon()).rejects.toMatchObject({ retryable: true, message: "Shopify temporarily unavailable (429)" });
});

it("publishes only active public offers, caches for one minute, and falls back safely when Shopify fails", async () => {
  vi.useFakeTimers({ now: at });
  const offer = (title: string, code: string, endsAt?: string) => ({
    codeDiscount: { title, status: "ACTIVE", endsAt, codes: { nodes: [{ code }] }, customerGets: { value: { percentage: 0.1 } } },
  });
  fetchMock.mockResolvedValueOnce(reply({ codeDiscountNodes: { nodes: [
    offer("Public: Launch", "LAUNCH10"), offer("Private welcome", "PRIVATE10"),
    offer("Public: Expired", "OLD10", at.toISOString()), offer("Public: Empty", ""), {},
  ] } }));
  const offers = [{ code: "LAUNCH10", label: "10% off" }];
  await expect(listPublicOffers()).resolves.toEqual(offers);
  vi.setSystemTime(at.getTime() + 59999);
  expect(await (await offersRoute()).json()).toEqual({ offers });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  vi.setSystemTime(at.getTime() + 60000);
  fetchMock.mockResolvedValueOnce(new Response(token, { status: 503 }));
  const fallback = await offersRoute();
  expect(fallback.status).toBe(503);
  expect(await fallback.json()).toEqual({ offers: [] });
  fetchMock.mockResolvedValueOnce(reply({ codeDiscountNodes: { nodes: [] } }));
  await expect(listPublicOffers()).resolves.toEqual([]);

  fetchMock.mockResolvedValueOnce(reply({ codeDiscountNodeByCode: offer("Public: Launch", "LAUNCH10") }));
  await expect(isPublicCode("launch10")).resolves.toBe(true);
  fetchMock.mockResolvedValueOnce(reply({ codeDiscountNodeByCode: offer("Private welcome", "PRIVATE10") }));
  await expect(isPublicCode("PRIVATE10")).resolves.toBe(false);
});

it("lists ordinary all-customer coupons while protecting personal codes", async () => {
  const { isPublicDiscount } = await import("@/lib/checkout/publicOffers");
  const offer = { title: "Summer", status: "ACTIVE", usageLimit: null, codesCount: { count: 1 }, customerSelection: { __typename: "DiscountCustomerAll" } };
  expect(isPublicDiscount(offer)).toBe(true);
  expect(isPublicDiscount({ ...offer, usageLimit: 1 })).toBe(false);
  expect(isPublicDiscount({ ...offer, customerSelection: { __typename: "DiscountCustomers" } })).toBe(false);
  expect(isPublicDiscount({ ...offer, codesCount: { count: 3 } })).toBe(false);
});

vi.mock("@/lib/shopify/adminToken", async (original) => ({
  ...await original<typeof import("@/lib/shopify/adminToken")>(),
  withAdminToken: (_domain: string, _send: unknown, request: (token: string) => Promise<Response>) =>
    request("fixture-admin-token"),
}));
