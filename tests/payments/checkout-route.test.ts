import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/shopify/cart", () => ({ createShopifyCart: vi.fn() }));
import { createShopifyCart } from "@/lib/shopify/cart";
import { POST } from "@/app/api/checkout/route";

const req = (body: unknown) =>
  new Request("http://localhost/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) as never;
const ITEMS = [{ merchandiseId: "gid://shopify/ProductVariant/1", quantity: 1 }];

beforeEach(() => vi.mocked(createShopifyCart).mockReset());

describe("POST /api/checkout (Shopify checkout)", () => {
  it("rejects an empty cart without contacting Shopify", async () => {
    const res = await POST(req({ items: [] }));
    expect(res.status).toBe(400);
    expect(createShopifyCart).not.toHaveBeenCalled();
  });

  it("returns the Shopify checkout URL for a valid cart", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue({
      id: "gid://shopify/Cart/1",
      checkoutUrl: "https://qwqrk9-d0.myshopify.com/cart/c/abc",
    } as never);
    const res = await POST(req({ items: ITEMS }));
    expect(res.status).toBe(200);
    expect((await res.json()).checkoutUrl).toBe("https://qwqrk9-d0.myshopify.com/cart/c/abc");
  });

  it("returns an error, never a guessed /cart/ link, when Shopify cannot create the cart", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue(null);
    const res = await POST(req({ items: ITEMS }));
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.checkoutUrl).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain("/cart/");
  });

  it("rejects a malformed item list", async () => {
    const res = await POST(req({ items: [{ merchandiseId: "x", quantity: 0 }] }));
    expect(res.status).toBe(400);
  });
});
