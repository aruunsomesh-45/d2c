import { describe, it, expect, afterEach } from "vitest";
import {
  allocateRefunds,
  balanceDuePaise,
  cancellationPlan,
  depositPaidPaise,
  hasRefunds,
  netPaidPaise,
  refundablePayments,
} from "@/lib/preorder/money";
import type { PreorderTransaction } from "@/lib/preorder/shopifyPreorder";
import { balancePaymentFromEvent, buildBalanceLinkBody, toIndianContact, BALANCE_NOTE_KIND } from "@/lib/preorder/razorpayLinks";
import { isPreorderAdminRequest } from "@/lib/preorder/adminAuth";
import { toOrderGid } from "@/lib/preorder/shopifyPreorder";

const TOTAL = 229900; // ₹2,299
const DEPOSIT = 91960; // 40%, ₹919.60
const BALANCE = TOTAL - DEPOSIT; // ₹1,379.40

function sale(id: string, amountPaise: number, createdAt: string, gateway = "razorpay"): PreorderTransaction {
  return { id, kind: "SALE", status: "SUCCESS", gateway, amountPaise, authorizationCode: id, createdAt };
}
function refund(id: string, amountPaise: number, createdAt: string): PreorderTransaction {
  return { id, kind: "REFUND", status: "SUCCESS", gateway: "razorpay", amountPaise, authorizationCode: id, createdAt };
}

describe("balance due", () => {
  it("is the rest of the total after the deposit", () => {
    expect(balanceDuePaise(TOTAL, [sale("pay_dep", DEPOSIT, "2026-01-01T00:00:00Z")])).toBe(BALANCE);
  });

  it("is zero once the balance is paid too", () => {
    const txs = [sale("pay_dep", DEPOSIT, "2026-01-01T00:00:00Z"), sale("pay_bal", BALANCE, "2026-02-01T00:00:00Z")];
    expect(balanceDuePaise(TOTAL, txs)).toBe(0);
  });

  it("ignores failed transactions, and counts manual balance payments", () => {
    const txs = [
      sale("pay_dep", DEPOSIT, "2026-01-01T00:00:00Z"),
      { ...sale("pay_x", 500, "2026-01-02T00:00:00Z"), status: "FAILURE" },
      sale("pay_bal", 1000, "2026-01-03T00:00:00Z", "manual"),
    ];
    expect(netPaidPaise(txs)).toBe(DEPOSIT + 1000);
  });

  it("never goes negative", () => {
    expect(balanceDuePaise(TOTAL, [sale("pay_big", TOTAL + 100, "2026-01-01T00:00:00Z")])).toBe(0);
  });
});

describe("cancellation", () => {
  it("keeps 10% of the deposit and refunds the rest", () => {
    const plan = cancellationPlan(DEPOSIT, DEPOSIT);
    expect(plan.feePaise).toBe(9196); // 10% of ₹919.60
    expect(plan.refundPaise).toBe(DEPOSIT - 9196);
  });

  it("keeps the fee on the deposit even when the balance was also paid", () => {
    const plan = cancellationPlan(DEPOSIT, DEPOSIT + BALANCE);
    expect(plan.feePaise).toBe(9196);
    expect(plan.refundPaise).toBe(DEPOSIT + BALANCE - 9196);
  });

  it("never keeps more than was paid", () => {
    const plan = cancellationPlan(DEPOSIT, 1000);
    expect(plan.feePaise).toBe(1000);
    expect(plan.refundPaise).toBe(0);
  });

  it("reads the deposit as the first successful Razorpay sale", () => {
    const txs = [sale("pay_bal", BALANCE, "2026-02-01T00:00:00Z"), sale("pay_dep", DEPOSIT, "2026-01-01T00:00:00Z")];
    expect(depositPaidPaise(txs)).toBe(DEPOSIT);
  });

  it("refunds the latest payment first and never more than each payment", () => {
    const payments = [
      { paymentId: "pay_dep", amountPaise: DEPOSIT },
      { paymentId: "pay_bal", amountPaise: BALANCE },
    ];
    expect(allocateRefunds(payments, BALANCE + 500)).toEqual([
      { paymentId: "pay_bal", amountPaise: BALANCE },
      { paymentId: "pay_dep", amountPaise: 500 },
    ]);
  });

  it("refuses a refund larger than what was paid", () => {
    expect(() => allocateRefunds([{ paymentId: "pay_dep", amountPaise: DEPOSIT }], DEPOSIT + 1)).toThrow();
  });

  it("makes no refund when nothing is to be refunded", () => {
    expect(allocateRefunds([{ paymentId: "pay_dep", amountPaise: DEPOSIT }], 0)).toEqual([]);
  });

  it("lists the deposit and balance payments as refundable, and detects existing refunds", () => {
    const txs = [sale("pay_dep", DEPOSIT, "2026-01-01T00:00:00Z"), refund("rfnd_1", 100, "2026-01-05T00:00:00Z")];
    expect(refundablePayments(txs, ["rzp-bal:pay_bal_1:137940", "Pre-order"])).toEqual([
      { paymentId: "pay_dep", amountPaise: DEPOSIT },
      { paymentId: "pay_bal_1", amountPaise: 137940 },
    ]);
    expect(hasRefunds(txs)).toBe(true);
    expect(hasRefunds([sale("pay_dep", DEPOSIT, "2026-01-01T00:00:00Z")])).toBe(false);
  });
});

describe("balance payment link", () => {
  it("asks for exactly the balance, with the order in the notes", () => {
    const body = buildBalanceLinkBody({
      orderGid: "gid://shopify/Order/6001",
      orderName: "#1005",
      amountPaise: BALANCE,
      customerName: "Asha Rao",
      email: "asha@example.com",
      phone: "9876543210",
    });
    expect(body.amount).toBe(BALANCE);
    expect(body.accept_partial).toBe(false);
    expect(body.notes).toEqual({ kind: BALANCE_NOTE_KIND, shopify_order_id: "gid://shopify/Order/6001", order_name: "#1005" });
    expect(body.customer).toEqual({ name: "Asha Rao", email: "asha@example.com", contact: "+919876543210" });
    expect(body.notify).toEqual({ email: true, sms: true });
  });

  it("does not send an email or a contact that is not valid", () => {
    const body = buildBalanceLinkBody({
      orderGid: "gid://shopify/Order/6002",
      orderName: "#1006",
      amountPaise: BALANCE,
      customerName: "",
      email: "not-an-email",
      phone: "12345",
    });
    expect(body.customer).toEqual({ name: "JuztMirrors customer" });
    expect(body.notify).toEqual({ email: false, sms: false });
  });

  it("normalises Indian mobile numbers only", () => {
    expect(toIndianContact("98765 43210")).toBe("+919876543210");
    expect(toIndianContact("+91 98765 43210")).toBe("+919876543210");
    expect(toIndianContact("1234567890")).toBeUndefined();
    expect(toIndianContact(null)).toBeUndefined();
  });
});

describe("balance payment webhook event", () => {
  const event = (overrides: { notes?: Record<string, string>; status?: string; event?: string } = {}) => ({
    event: overrides.event ?? "payment_link.paid",
    payload: {
      payment_link: { entity: { notes: overrides.notes ?? { kind: BALANCE_NOTE_KIND, shopify_order_id: "gid://shopify/Order/6001" } } },
      payment: { entity: { id: "pay_bal_1", amount: BALANCE, status: overrides.status ?? "captured" } },
    },
  });

  it("reads a paid balance link for a pre-order", () => {
    expect(balancePaymentFromEvent(event())).toEqual({ orderGid: "gid://shopify/Order/6001", paymentId: "pay_bal_1", amountPaise: BALANCE });
  });

  it("ignores other events, other links, and uncaptured payments", () => {
    expect(balancePaymentFromEvent(event({ event: "payment.captured" }))).toBeNull();
    expect(balancePaymentFromEvent(event({ notes: { kind: "something_else", shopify_order_id: "gid://shopify/Order/1" } }))).toBeNull();
    expect(balancePaymentFromEvent(event({ status: "authorized" }))).toBeNull();
  });
});

describe("pre-order admin access", () => {
  const SECRET = "a-long-enough-admin-secret-value";
  const original = process.env.PREORDER_ADMIN_SECRET;
  afterEach(() => {
    process.env.PREORDER_ADMIN_SECRET = original;
  });

  const req = (auth?: string) => new Request("http://localhost/api/admin/preorder/cancel", { headers: auth ? { authorization: auth } : {} });

  it("accepts only the exact bearer secret", () => {
    process.env.PREORDER_ADMIN_SECRET = SECRET;
    expect(isPreorderAdminRequest(req(`Bearer ${SECRET}`))).toBe(true);
    expect(isPreorderAdminRequest(req(`Bearer ${SECRET}x`))).toBe(false);
    expect(isPreorderAdminRequest(req(undefined))).toBe(false);
  });

  it("fails closed when the secret is missing or short", () => {
    process.env.PREORDER_ADMIN_SECRET = "short";
    expect(isPreorderAdminRequest(req("Bearer short"))).toBe(false);
    delete process.env.PREORDER_ADMIN_SECRET;
    expect(isPreorderAdminRequest(req("Bearer "))).toBe(false);
  });
});

describe("order IDs", () => {
  it("accepts a GID or a bare number, and rejects anything else", () => {
    expect(toOrderGid("gid://shopify/Order/6001")).toBe("gid://shopify/Order/6001");
    expect(toOrderGid("6001")).toBe("gid://shopify/Order/6001");
    expect(toOrderGid("#1005")).toBeNull();
    expect(toOrderGid("gid://shopify/Customer/1")).toBeNull();
  });
});
