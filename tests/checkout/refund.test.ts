import { describe, it, expect, vi } from "vitest";
import { fulfilPaidPayment, type FulfilDeps } from "@/lib/checkout/fulfil";
import { refundPaymentInFull } from "@/lib/razorpay/refunds";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";

const CART = "gid://shopify/Cart/abc123?key=xyz";
const notes = encodeCheckoutNotes({ cartId: CART });
const customer_details = { email: "asha@example.com", contact: "+919876543210", shipping_address: { name: "Asha Rao", line1: "12 MG Road", city: "Bengaluru", state: "Karnataka", zipcode: "560038" } };
const cart = { totalPaise: 149900, currency: "INR", lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "T", title: "T", unitPaise: 149900, imageUrl: "" }] };
const creds = { keyId: "rzp_test_k", keySecret: "s" };

function deps(over: { order?: Record<string, unknown>; payment?: Record<string, unknown>; cart?: unknown; refund?: FulfilDeps["refund"] } = {}): FulfilDeps {
  return {
    fetchOrder: vi.fn(async () => ({ id: "order_1", amount: 149900, amount_paid: 0, currency: "INR", receipt: null, status: "paid", notes, customer_details, ...over.order }) as never),
    fetchPayment: vi.fn(async () => ({ id: "pay_1", order_id: "order_1", amount: 149900, currency: "INR", status: "captured", method: "upi", ...over.payment }) as never),
    fetchCart: vi.fn(async () => (over.cart === undefined ? cart : over.cart) as never),
    createOrder: vi.fn(async () => ({ id: "gid://shopify/Order/9", name: "#1" })),
    refund: over.refund,
  };
}
const input = { razorpayOrderId: "order_1", razorpayPaymentId: "pay_1" };

describe("automatic refund for permanent failures", () => {
  it("refunds a captured payment when the cart has gone (no order can be created)", async () => {
    const refund = vi.fn(async () => ({ refunded: true, message: "ok" }));
    const r = await fulfilPaidPayment(input, deps({ cart: null, refund }));
    expect(refund).toHaveBeenCalledWith("pay_1", expect.stringContaining("cart_missing"));
    expect(r).toMatchObject({ ok: false, reason: "cart_missing", refunded: true });
    expect(r.ok ? "" : r.message).toContain("refunded");
  });

  it("refunds when the amount does not match", async () => {
    const refund = vi.fn(async () => ({ refunded: true, message: "ok" }));
    const r = await fulfilPaidPayment(input, deps({ cart: { ...cart, totalPaise: 100 }, refund }));
    expect(refund).toHaveBeenCalledTimes(1);
    expect(r).toMatchObject({ reason: "amount_mismatch", refunded: true });
  });

  it("does not refund a retryable failure (Razorpay will resend)", async () => {
    const refund = vi.fn(async () => ({ refunded: true, message: "ok" }));
    const d = deps({ refund });
    vi.mocked(d.fetchCart).mockRejectedValueOnce(new Error("timeout"));
    const r = await fulfilPaidPayment(input, d);
    expect(refund).not.toHaveBeenCalled();
    expect(r).toMatchObject({ reason: "gateway_error", retryable: true });
  });

  it("does not refund a payment that is not yet captured", async () => {
    const refund = vi.fn(async () => ({ refunded: true, message: "ok" }));
    await fulfilPaidPayment(input, deps({ payment: { status: "authorized" }, refund }));
    expect(refund).not.toHaveBeenCalled();
  });

  it("does not refund a payment that belongs to another order (a person checks it)", async () => {
    const refund = vi.fn(async () => ({ refunded: true, message: "ok" }));
    const r = await fulfilPaidPayment(input, deps({ payment: { order_id: "order_OTHER" }, refund }));
    expect(refund).not.toHaveBeenCalled();
    expect(r).toMatchObject({ reason: "payment_not_for_order" });
  });

  it("tells the customer to expect a manual refund when the automatic one fails", async () => {
    const refund = vi.fn(async () => ({ refunded: false, message: "gateway down" }));
    const r = await fulfilPaidPayment(input, deps({ cart: null, refund }));
    expect(r).toMatchObject({ refunded: false });
    expect(r.ok ? "" : r.message).toContain("refund you manually");
  });

  it("does nothing extra when no refund capability is provided", async () => {
    const r = await fulfilPaidPayment(input, deps({ cart: null }));
    expect(r).toMatchObject({ ok: false, reason: "cart_missing" });
    expect(r.ok ? undefined : r.refunded).toBeUndefined();
  });
});

describe("refundPaymentInFull", () => {
  const payment = { id: "pay_9", amount: 1000, status: "captured" as const };

  it("posts a full refund to Razorpay", async () => {
    const f = vi.fn(async () => Response.json({ id: "rfnd_1" }));
    const r = await refundPaymentInFull(payment, "reason", creds, f as never);
    expect(r).toMatchObject({ refunded: true, refundId: "rfnd_1" });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.razorpay.com/v1/payments/pay_9/refund");
    expect(JSON.parse(String(init.body)).amount).toBe(1000);
  });

  it("reuses the same refund request after a dropped response", async () => {
    const send = vi.fn().mockRejectedValueOnce(new Error("reset")).mockResolvedValueOnce(Response.json({ id:"rfnd_2" }));
    expect((await refundPaymentInFull(payment, "reason", creds, send)).refunded).toBe(true);
    const [first, second] = send.mock.calls.map(call => call[1]);
    expect(first.headers["X-Refund-Idempotency"]).toBe("jm-full-pay_9-1000");
    expect(second.headers).toEqual(first.headers);
    expect(second.body).toBe(first.body);
  });

  it("does not refund twice", async () => {
    const f = vi.fn();
    const r = await refundPaymentInFull({ ...payment, amount_refunded: 1000 }, "reason", creds, f as never);
    expect(f).not.toHaveBeenCalled();
    expect(r.refunded).toBe(true);
  });

  it("refunds only the remaining amount after a partial refund", async () => {
    const f = vi.fn(async () => Response.json({ id: "rfnd_2" }));
    await refundPaymentInFull({ ...payment, amount_refunded: 400 }, "reason", creds, f as never);
    expect(JSON.parse(String((f.mock.calls[0] as unknown as [string, RequestInit])[1].body)).amount).toBe(600);
  });

  it("reports a failed refund without throwing", async () => {
    const f = vi.fn(async () => Response.json({ error: { description: "Payment is already refunded" } }, { status: 400 }));
    const r = await refundPaymentInFull(payment, "reason", creds, f as never);
    expect(r).toMatchObject({ refunded: false, message: "Payment is already refunded" });
  });

  it("does nothing for a payment that is not captured", async () => {
    const f = vi.fn();
    const r = await refundPaymentInFull({ ...payment, status: "failed" as never }, "reason", creds, f as never);
    expect(f).not.toHaveBeenCalled();
    expect(r.refunded).toBe(false);
  });
});
