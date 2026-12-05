import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/shopify/cart", () => ({
  createShopifyCart: vi.fn(),
  applyCartDiscount: vi.fn(),
}));
vi.mock("@/lib/checkout/discountLedger", () => ({
  findRedemption: vi.fn(async () => null),
}));

import { createShopifyCart, applyCartDiscount } from "@/lib/shopify/cart";
import { findRedemption } from "@/lib/checkout/discountLedger";
import { POST } from "@/app/api/discount/check/route";

let ip = 0;
const ITEMS = [{ merchandiseId: "gid://shopify/ProductVariant/1", quantity: 1 }];
const req = (body: unknown) =>
  new Request("http://localhost/api/discount/check", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `198.51.100.${++ip}` },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.mocked(createShopifyCart).mockReset();
  vi.mocked(applyCartDiscount).mockReset();
  vi.mocked(findRedemption).mockReset();
  vi.mocked(findRedemption).mockResolvedValue(null);
  vi.mocked(createShopifyCart).mockResolvedValue({ id: "gid://shopify/Cart/c1?key=k" } as never);
});

describe("discount check: input edges", () => {
  it("refuses an empty cart", async () => {
    const res = await POST(req({ items: [], code: "SPRING25" }));
    expect(res.status).toBe(400);
    expect(createShopifyCart).not.toHaveBeenCalled();
  });

  it("refuses a malformed cart line", async () => {
    const res = await POST(req({ items: [{ merchandiseId: "x", quantity: 1 }], code: "SPRING25" }));
    expect(res.status).toBe(400);
  });

  it("refuses a missing or malformed code before contacting Shopify", async () => {
    expect((await POST(req({ items: ITEMS, code: "" }))).status).toBe(422);
    expect((await POST(req({ items: ITEMS, code: "BAD CODE!" }))).status).toBe(422);
    expect(createShopifyCart).not.toHaveBeenCalled();
  });

  it("refuses a request that is not JSON", async () => {
    const res = await POST(new Request("http://localhost/api/discount/check", { method: "POST", headers: { "x-forwarded-for": "203.0.113.200" }, body: "{bad" }) as never);
    expect(res.status).toBe(400);
  });
});

describe("discount check: Shopify and one-time rules", () => {
  it("says the code is not valid when Shopify does not accept it for this cart", async () => {
    vi.mocked(applyCartDiscount).mockResolvedValue({ applicable: false, subtotalPaise: 149900, totalPaise: 149900, message: "This discount code is not valid for your cart." });
    const res = await POST(req({ items: ITEMS, code: "EXPIRED" }));
    expect(res.status).toBe(422);
    expect((await res.json()).valid).toBe(false);
  });

  it("refuses a code that has already been used, even if Shopify accepts it", async () => {
    vi.mocked(applyCartDiscount).mockResolvedValue({ applicable: true, subtotalPaise: 149900, totalPaise: 134910, message: "Discount applied." });
    vi.mocked(findRedemption).mockResolvedValue({ id: "m1", paymentId: "pay_old" });
    const res = await POST(req({ items: ITEMS, code: "SPRING25" }));
    expect(res.status).toBe(422);
    expect(await res.json()).toMatchObject({ error: "This discount code has already been used." });
  });

  it("returns the new total and the saving for a valid, unused code", async () => {
    vi.mocked(applyCartDiscount).mockResolvedValue({ applicable: true, subtotalPaise: 149900, totalPaise: 134910, message: "Discount applied." });
    const res = await POST(req({ items: ITEMS, code: "spring25" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ valid: true, code: "SPRING25", subtotalPaise: 149900, totalPaise: 134910, savingPaise: 14990 });
  });

  it("returns 503 when Shopify cannot be reached, and does not say the code is invalid", async () => {
    vi.mocked(createShopifyCart).mockRejectedValue(new Error("network"));
    const res = await POST(req({ items: ITEMS, code: "SPRING25" }));
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.valid).toBe(false);
    expect(body.error).not.toMatch(/not valid/);
  });

  it("returns 502 when the cart cannot be created", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue(null);
    expect((await POST(req({ items: ITEMS, code: "SPRING25" }))).status).toBe(502);
  });
});

describe("discount check: the saving is measured before the discount", () => {
  it("shows the full saving, not zero, when Shopify's subtotal already has the discount in it", async () => {
    vi.mocked(createShopifyCart).mockResolvedValue({ id: "gid://shopify/Cart/c2?key=k", cost: { totalAmount: { amount: "1499.00", currencyCode: "INR" } } } as never);
    vi.mocked(applyCartDiscount).mockResolvedValue({ applicable: true, subtotalPaise: 134910, totalPaise: 134910, message: "Discount applied." });
    const res = await POST(req({ items: ITEMS, code: "SPRING25" }));
    expect(await res.json()).toMatchObject({ totalPaise: 134910, savingPaise: 14990 });
  });
});

describe("discount check: code guessing", () => {
  it("stops after too many attempts from one client", async () => {
    const fixedIp = "203.0.113.77";
    const attempt = () =>
      new Request("http://localhost/api/discount/check", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": fixedIp },
        body: JSON.stringify({ items: ITEMS, code: "GUESS" + Math.random().toString(36).slice(2, 6).toUpperCase() }),
      }) as never;
    vi.mocked(applyCartDiscount).mockResolvedValue({ applicable: false, subtotalPaise: 1, totalPaise: 1, message: "no" });
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) statuses.push((await POST(attempt())).status);
    expect(statuses.slice(0, 10).every((s) => s === 422)).toBe(true);
    expect(statuses[10]).toBe(429);
    expect(statuses[11]).toBe(429);
  });

  it("valid codes do not use up the allowance", async () => {
    const ip = "203.0.113.88";
    const valid = () =>
      new Request("http://localhost/api/discount/check", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({ items: ITEMS, code: "SPRING25" }),
      }) as never;
    vi.mocked(applyCartDiscount).mockResolvedValue({ applicable: true, subtotalPaise: 149900, totalPaise: 134910, message: "ok" });
    const statuses: number[] = [];
    for (let i = 0; i < 15; i++) statuses.push((await POST(valid())).status);
    expect(statuses.every((s) => s === 200)).toBe(true);
  });
});
