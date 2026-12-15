import { createHmac } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as sendLink } from "@/app/api/admin/preorder/balance-link/route";
import { POST as cancel } from "@/app/api/admin/preorder/cancel/route";
import { POST as razorpayWebhook } from "@/app/api/webhooks/razorpay/route";
import { createBalanceLink } from "@/lib/preorder/razorpayLinks";
import { recordBalancePayment } from "@/lib/preorder/recordBalance";
import { balancePaymentsFromTags, balanceTag, cancelShopifyOrder, fetchPreorderOrder, recordBalanceSale, recordRazorpayRefund, setOrderTags } from "@/lib/preorder/shopifyPreorder";
import { fetchRazorpayOrder, fetchRazorpayPayment } from "@/lib/razorpay/api";
import { refundPaymentAmount } from "@/lib/razorpay/refunds";
import { liveFulfilDeps } from "@/lib/checkout/fulfil";

const secret = "fixture-preorder-admin-secret";
const creds = { keyId: "test-key", keySecret: "fixture-gateway-secret" };
const gid = "gid://shopify/Order/8";
const balance = { paymentId: "pay_balance", orderGid: gid, amountPaise: 6000 };
const deposit = {
  id: "pay_deposit", authorizationCode: "pay_deposit", gateway: "razorpay", status: "SUCCESS",
  kind: "SALE", createdAt: "2030-01-01T00:00:00Z", amountSet: { shopMoney: { amount: "40.00" } },
};
const order = {
  id: gid, name: "#1008", tags: ["Pre-order", "Balance due"], cancelledAt: null, email: null, phone: null,
  shippingAddress: { name: "Asha Rao", phone: "9876543210" }, totalPriceSet: { shopMoney: { amount: "100.00" } },
  transactions: [deposit],
};
const linkInput = { orderGid: gid, orderName: order.name, amountPaise: 6000, customerName: "", email: null, phone: null };
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const reply = (data: unknown) => Response.json({ data });
const orderReply = (overrides = {}) => reply({ order: { ...order, ...overrides } });
const success = (operation: string, result = {}) => reply({ [operation]: { userErrors: [], ...result } });
const rejection = (operation: string) => reply({ [operation]: { userErrors: [{ message: "Rejected by Shopify" }] } });
const bodyAt = (index: number) => JSON.parse(String(fetchMock.mock.calls[index][1].body));
function request(body: unknown, auth: string | null = secret) {
  return new Request("http://localhost/api/admin/preorder", {
    method: "POST", headers: auth ? { authorization: `Bearer ${auth}` } : {},
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("PREORDER_ADMIN_SECRET", secret);
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "fixtures.myshopify.com");
  vi.stubEnv("RAZORPAY_KEY_ID", creds.keyId);
  vi.stubEnv("RAZORPAY_KEY_SECRET", creds.keySecret);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each([sendLink, cancel])("requires the admin bearer and rejects invalid order IDs before contacting providers", async (handler) => {
  expect((await handler(request({ orderId: "8" }, null))).status).toBe(401);
  expect((await handler(request({ orderId: "8" }, secret + "x"))).status).toBe(401);
  expect((await handler(request({ orderId: "gid://shopify/Customer/8" }))).status).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
  fetchMock.mockResolvedValueOnce(reply({ order: null }));
  expect((await handler(request({ orderId: "8" }))).status).toBe(404);
});

it("creates a link for exactly the balance and blocks implicit resend", async () => {
  fetchMock.mockResolvedValueOnce(orderReply({ tags: [...order.tags, "Balance link sent"] }));
  expect((await sendLink(request({ orderId: "8", resend: "true" }))).status).toBe(409);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fetchMock.mockResolvedValueOnce(orderReply({ tags: [...order.tags, "Balance link sent"] }));
  fetchMock.mockResolvedValueOnce(Response.json({ id: "plink_1", short_url: "https://rzp.io/fixture" }));
  fetchMock.mockResolvedValueOnce(success("tagsAdd"));
  const response = await sendLink(request({ orderId: "8", resend: true }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    ok: true, order: "#1008", amountPaise: 6000, linkId: "plink_1", shortUrl: "https://rzp.io/fixture", deliveredByRazorpay: true,
  });
  expect(bodyAt(2)).toMatchObject({ amount: 6000, accept_partial: false, notes: { shopify_order_id: gid } });
  expect(bodyAt(3).variables).toEqual({ id: gid, tags: ["Balance due", "Balance link sent"] });
});

it("refunds net of the cancellation fee and prevents a repeat on an already cancelled order", async () => {
  fetchMock.mockResolvedValueOnce(orderReply());
  fetchMock.mockResolvedValueOnce(Response.json({ id: "rfnd_1" }));
  fetchMock.mockResolvedValueOnce(success("refundCreate", { refund: { id: "refund" } }));
  fetchMock.mockResolvedValueOnce(success("orderCancel", { orderCancelUserErrors: [] }));
  fetchMock.mockResolvedValueOnce(success("tagsRemove")).mockResolvedValueOnce(success("tagsAdd"));
  const response = await cancel(request({ orderId: "8" }));
  expect(await response.json()).toMatchObject({
    ok: true, feeKeptPaise: 400, refundedPaise: 3600, refunds: [{ paymentId: "pay_deposit", refundId: "rfnd_1", amountPaise: 3600 }],
  });
  expect(bodyAt(1).amount).toBe(3600);
  expect(bodyAt(2).variables.input.transactions).toEqual([{ orderId: gid, gateway: "razorpay", kind: "REFUND", amount: "36.00" }]);
  expect(bodyAt(3).variables).toMatchObject({ orderId: gid, refund: false, restock: true });
  fetchMock.mockResolvedValueOnce(orderReply({ cancelledAt: "2030-01-01T00:00:00Z" }));
  expect((await cancel(request({ orderId: "8" }))).status).toBe(409);
  expect(fetchMock).toHaveBeenCalledTimes(7);
});

it("reports a completed refund if a subsequent write fails and performs no further mutations", async () => {
  fetchMock.mockResolvedValueOnce(orderReply());
  fetchMock.mockResolvedValueOnce(Response.json({ id: "rfnd_1" }));
  fetchMock.mockRejectedValueOnce(new Error(creds.keySecret));
  const result = await cancel(request({ orderId: "8" }));
  expect(result.status).toBe(502);
  const json = await result.json();
  expect(json.refundsMade).toEqual([{ paymentId: "pay_deposit", refundId: "rfnd_1", amountPaise: 3600 }]);
  expect(json.error).not.toContain(creds.keySecret);
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

it("records only the authoritative balance and recognizes a previously recorded payment", async () => {
  fetchMock.mockResolvedValueOnce(orderReply());
  await expect(recordBalancePayment({ ...balance, amountPaise: 5999 })).resolves.toEqual({
    status: "amount_mismatch", expectedPaise: 6000, receivedPaise: 5999,
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fetchMock.mockResolvedValueOnce(orderReply()).mockResolvedValueOnce(success("orderCreateManualPayment"));
  fetchMock.mockResolvedValueOnce(success("tagsAdd")).mockResolvedValueOnce(success("tagsRemove")).mockResolvedValueOnce(success("tagsAdd"));
  await expect(recordBalancePayment(balance)).resolves.toEqual({ status: "recorded", balanceLeftPaise: 0 });
  expect(bodyAt(2).variables).toEqual({ id: gid, paymentMethodName: "Razorpay balance pay_balance" });
  const ledgerTag = balanceTag(balance.paymentId, balance.amountPaise);
  expect(bodyAt(3).variables.tags).toEqual([ledgerTag]);
  expect(balancePaymentsFromTags([ledgerTag, "", "rzp-bal:garbage:400", "rzp-bal:pay_balance:-1"])).toEqual([
    { paymentId: "pay_balance", amountPaise: 6000 },
  ]);
  fetchMock.mockResolvedValueOnce(orderReply({ tags: [ledgerTag] }));
  expect((await recordBalancePayment(balance)).status).toBe("already_recorded");
  expect(fetchMock).toHaveBeenCalledTimes(7);
  fetchMock.mockResolvedValueOnce(reply({ order: null }));
  await expect(recordBalancePayment(balance)).rejects.toThrow(/not found/);
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await expect(recordBalancePayment(balance)).rejects.toMatchObject({ retryable: true });
});

it("normalizes Shopify preorder data and stops mutations on provider validation errors", async () => {
  fetchMock.mockResolvedValueOnce(orderReply());
  await expect(fetchPreorderOrder(gid)).resolves.toMatchObject({ id: gid, phone: "9876543210", totalPaise: 10000, transactions: [{ amountPaise: 4000 }] });
  await setOrderTags(gid, [], []);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fetchMock.mockResolvedValueOnce(rejection("tagsRemove"));
  await expect(setOrderTags(gid, ["new"], ["old"])).rejects.toThrow(/Tag removal failed/);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  fetchMock.mockResolvedValueOnce(rejection("orderCreateManualPayment"));
  await expect(recordBalanceSale(gid, "pay_balance")).rejects.toThrow(/Balance not recorded/);
  fetchMock.mockResolvedValueOnce(rejection("refundCreate"));
  await expect(recordRazorpayRefund(gid, 0, "rfnd_1")).rejects.toThrow(/Refund not recorded/);
  fetchMock.mockResolvedValueOnce(success("orderCancel", { orderCancelUserErrors: [{ message: "Denied" }] }));
  await expect(cancelShopifyOrder(gid, "x".repeat(501))).rejects.toThrow("Shopify cancel failed: Denied");
  expect(bodyAt(4).variables.staffNote).toHaveLength(500);
});

it("checks the raw webhook HMAC before touching Shopify and distinguishes replay, mismatch, and retry", async () => {
  const key = "fixture-webhook-signing-key";
  vi.stubEnv("RAZORPAY_WEBHOOK_SECRET", key);
  const raw = JSON.stringify({
    event: "payment_link.paid",
    payload: {
      payment_link: { entity: { notes: { kind: "preorder_balance", shopify_order_id: gid } } },
      payment: { entity: { id: balance.paymentId, status: "captured", amount: balance.amountPaise } },
    },
  });
  const signature = createHmac("sha256", key).update(raw).digest("hex");
  const hook = (body: string) => razorpayWebhook(new Request("http://localhost/api/webhooks/razorpay", {
    method: "POST", body, headers: { "x-razorpay-signature": signature },
  }));
  expect((await hook(raw + " ")).status).toBe(401);
  expect(fetchMock).not.toHaveBeenCalled();
  fetchMock.mockResolvedValueOnce(orderReply({ tags: [balanceTag(balance.paymentId, balance.amountPaise)] }));
  expect(await (await hook(raw)).json()).toEqual({ received: true, handled: true, action: "already_recorded" });
  fetchMock.mockResolvedValueOnce(orderReply({ transactions: [] }));
  const mismatch = await hook(raw);
  expect(mismatch.status).toBe(200);
  expect(await mismatch.json()).toEqual({ received: true, handled: false, reason: "balance_amount_mismatch" });
  fetchMock.mockResolvedValueOnce(new Response(key, { status: 503 }));
  const transient = await hook(raw);
  expect(transient.status).toBe(500);
  expect(await transient.json()).toEqual({ error: "Balance not recorded, retry" });
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

it("calls Razorpay with encoded IDs and server credentials, preserving HTTP status without response details", async () => {
  const payment = { id: "pay_1", order_id: "order_1", status: "captured", amount: 6000 };
  fetchMock.mockResolvedValueOnce(Response.json(payment));
  await expect(fetchRazorpayPayment("pay_/1", creds, fetchMock)).resolves.toEqual(payment);
  expect(fetchMock.mock.calls[0][0]).toBe("https://api.razorpay.com/v1/payments/pay_%2F1");
  expect(new Headers(fetchMock.mock.calls[0][1].headers).get("authorization")).toBe(
    "Basic " + Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64"),
  );
  const fetchedOrder = { id: "order_1", amount: 6000, currency: "INR" };
  fetchMock.mockResolvedValueOnce(Response.json(fetchedOrder));
  await expect(liveFulfilDeps(creds).fetchOrder("order_1")).resolves.toEqual(fetchedOrder);
  fetchMock.mockResolvedValueOnce(new Response(creds.keySecret, { status: 401 }));
  await expect(fetchRazorpayOrder("", creds, fetchMock)).rejects.toMatchObject({ status: 401, message: "Razorpay request failed with status 401" });
  fetchMock.mockResolvedValueOnce(new Response(creds.keySecret, { status: 503 }));
  await expect(liveFulfilDeps(creds).fetchPayment("pay_1")).rejects.toMatchObject({ status: 503, message: "Razorpay request failed with status 503" });
});

it("rejects invalid paise locally and handles missing or rejected Razorpay link and refund responses", async () => {
  for (const amount of [0, -1, 1.5, NaN]) {
    await expect(refundPaymentAmount("pay_1", amount, "", creds, fetchMock)).rejects.toThrow(/positive whole number/);
  }
  expect(fetchMock).not.toHaveBeenCalled();
  fetchMock.mockResolvedValueOnce(Response.json({ id: "rfnd_1" }));
  await expect(refundPaymentAmount("pay_1", 1, "x".repeat(201), creds, fetchMock)).resolves.toEqual({ refundId: "rfnd_1" });
  expect(bodyAt(0)).toEqual({ amount: 1, speed: "normal", notes: { reason: "x".repeat(200) } });
  fetchMock.mockResolvedValueOnce(new Response(creds.keySecret, { status: 503 }));
  await expect(refundPaymentAmount("pay_1", 1, "", creds, fetchMock)).rejects.toThrow("status 503");
  fetchMock.mockResolvedValueOnce(Response.json({ id: "plink_1" }));
  await expect(createBalanceLink(linkInput, creds, fetchMock)).rejects.toThrow("Payment link not created: status 200");
  fetchMock.mockResolvedValueOnce(Response.json({ error: { description: "Invalid amount" } }, { status: 400 }));
  await expect(createBalanceLink({ ...linkInput, amountPaise: 0 }, creds, fetchMock)).rejects.toThrow("Invalid amount");
});

vi.mock("@/lib/shopify/adminToken", async (original) => ({
  ...await original<typeof import("@/lib/shopify/adminToken")>(),
  withAdminToken: (_domain: string, _send: unknown, request: (token: string) => Promise<Response>) =>
    request("fixture-admin-token"),
}));
