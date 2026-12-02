import { describe, it, expect, vi } from "vitest";
import { createRazorpayOrder, RazorpayApiError } from "@/lib/razorpay/orders";

const creds = { keyId: "rzp_test_key", keySecret: "rzp_secret" };
const LINES = [{ sku: "SKU-1", variant_id: "gid://shopify/ProductVariant/1", price: 129900, offer_price: 129900, quantity: 1, name: "Classic", description: "Classic" }];

describe("createRazorpayOrder", () => {
  it("posts amount in paise with Basic auth and line_items_total for Magic Checkout", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({ id: "order_1", entity: "order", amount: 129900, currency: "INR", receipt: "r", status: "created" }),
        { status: 200 }
      )
    );

    const order = await createRazorpayOrder(
      { amountPaise: 129900, currency: "INR", receipt: "r", lineItems: LINES, lineItemsTotalPaise: 129900 },
      creds,
      fetchMock as unknown as typeof fetch
    );

    expect(order.id).toBe("order_1");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.razorpay.com/v1/orders");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      `Basic ${Buffer.from("rzp_test_key:rzp_secret").toString("base64")}`
    );
    const body = JSON.parse(init.body as string);
    expect(body.amount).toBe(129900);
    expect(body.line_items_total).toBe(129900);
    expect(body.line_items).toEqual(LINES);
    expect(body.currency).toBe("INR");
  });

  it("throws RazorpayApiError with the status when Razorpay rejects the request", async () => {
    const fetchMock = vi.fn(async () => new Response('{"error":"bad auth"}', { status: 401 }));
    const call = createRazorpayOrder(
      { amountPaise: 100, currency: "INR", receipt: "r", lineItems: LINES, lineItemsTotalPaise: 100 },
      creds,
      fetchMock as unknown as typeof fetch
    );
    await expect(call).rejects.toBeInstanceOf(RazorpayApiError);
    await expect(call).rejects.toMatchObject({ status: 401 });
  });
});
