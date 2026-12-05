import { describe, it, expect } from "vitest";
import { isPublicDiscount, offerLabel, PUBLIC_TITLE_PREFIX } from "@/lib/checkout/publicOffers";

const NOW = Date.parse("2026-06-01T00:00:00Z");

describe("public offers", () => {
  it("lists only active discounts whose title carries the public prefix", () => {
    expect(isPublicDiscount({ title: `${PUBLIC_TITLE_PREFIX} Welcome 10%`, status: "ACTIVE" }, NOW)).toBe(true);
    expect(isPublicDiscount({ title: "Website welcome WELCOME10-K7Q2XM9B", status: "ACTIVE" }, NOW)).toBe(false);
    expect(isPublicDiscount({ title: `${PUBLIC_TITLE_PREFIX} Old`, status: "EXPIRED" }, NOW)).toBe(false);
  });

  it("drops offers whose end date has passed", () => {
    expect(isPublicDiscount({ title: `${PUBLIC_TITLE_PREFIX} Sale`, status: "ACTIVE", endsAt: "2026-05-01T00:00:00Z" }, NOW)).toBe(false);
    expect(isPublicDiscount({ title: `${PUBLIC_TITLE_PREFIX} Sale`, status: "ACTIVE", endsAt: "2026-07-01T00:00:00Z" }, NOW)).toBe(true);
  });

  it("labels percentage and fixed-amount offers for customers", () => {
    expect(offerLabel({ percentage: 0.1 })).toBe("10% off");
    expect(offerLabel({ amount: { amount: "200.00", currencyCode: "INR" } })).toBe("₹200 off");
    expect(offerLabel(undefined)).toBe("Discount");
  });
});
