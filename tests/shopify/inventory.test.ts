import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/shopify/admin", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/shopify/admin")>()),
  adminGraphql: vi.fn(),
}));

import { adminGraphql } from "@/lib/shopify/admin";
import { createPaidShopifyOrder, type PaidOrderInput } from "@/lib/shopify/orders";

const paid: PaidOrderInput = {
  razorpayPaymentId: "pay_inv_1",
  razorpayOrderId: "order_inv_1",
  email: "asha@example.com",
  shipping: { name: "Asha Rao", phone: "9876543210", address1: "12 MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560038" },
  lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 2 }],
  amountPaise: 299800,
  currency: "INR",
};

beforeEach(() => {
  vi.mocked(adminGraphql).mockReset();
  vi.mocked(adminGraphql).mockResolvedValue({ orderCreate: { order: { id: "gid://shopify/Order/1", name: "#1" }, userErrors: [] } } as never);
});

describe("Shopify order creation reduces stock", () => {
  it("asks Shopify to decrement inventory for the sold items", async () => {
    await createPaidShopifyOrder(paid);
    const variables = vi.mocked(adminGraphql).mock.calls[0][1] as { options: { inventoryBehaviour: string } };
    expect(variables.options.inventoryBehaviour).toBe("DECREMENT_OBEYING_POLICY");
  });

  it("sends the customer receipt only when there is an email address", async () => {
    await createPaidShopifyOrder(paid);
    const variables = vi.mocked(adminGraphql).mock.calls[0][1] as { options: Record<string, unknown> };
    expect(variables.options).toMatchObject({ sendReceipt: true, sendFulfillmentReceipt: false });
    vi.mocked(adminGraphql).mockClear();
    await createPaidShopifyOrder({ ...paid, email: "" });
    const noEmail = vi.mocked(adminGraphql).mock.calls[0][1] as { options: Record<string, unknown> };
    expect(noEmail.options).toMatchObject({ sendReceipt: false });
  });

  it("records the payment as a money object, the shape Shopify requires", async () => {
    await createPaidShopifyOrder(paid);
    const variables = vi.mocked(adminGraphql).mock.calls[0][1] as { order: { transactions: Record<string, unknown>[] } };
    const txn = variables.order.transactions[0];
    expect(txn).not.toHaveProperty("amount");
    expect(txn.amountSet).toEqual({ shopMoney: { amount: "2998.00", currencyCode: "INR" } });
  });

  it("sends the sold quantity as the line item", async () => {
    await createPaidShopifyOrder(paid);
    const variables = vi.mocked(adminGraphql).mock.calls[0][1] as { order: { lineItems: { quantity: number }[] } };
    expect(variables.order.lineItems).toEqual([{ variantId: "gid://shopify/ProductVariant/1", quantity: 2, requiresShipping: true }]);
  });
});
