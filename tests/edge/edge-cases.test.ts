import { describe, it, expect } from "vitest";
import { toPaise } from "@/lib/razorpay/payment";
import { decodeCheckoutNotes, encodeCheckoutNotes, MAX_NOTE_VALUE } from "@/lib/checkout/notes";
import { checkRateLimit, rateLimitStoreSize } from "@/lib/enquiry/rateLimit";
import { isValidAwb, parseTrackingResponse, DelhiveryError } from "@/lib/delhivery/track";
import { normaliseIndianPhone, validateShipmentOrder, type ShipmentOrder } from "@/lib/delhivery/shipment";
import { buildShippingInfo } from "@/lib/checkout/shippingInfo";
import { candidatesFor, cleanLocationName } from "@/lib/geo/geocode";

describe("money to paise (Razorpay amounts)", () => {
  it.each([
    ["0", 0],
    ["0.01", 1],
    ["1.5", 150],
    ["1.50", 150],
    ["  12.34 ", 1234],
    ["100000", 10000000],
  ])("converts %s to %i paise", (input, paise) => {
    expect(toPaise(input)).toBe(paise);
  });

  it.each(["1.", ".5", "-1", "1,000", "1.555", "", "abc", "1e3", "1.2.3"])("rejects %j", (input) => {
    expect(() => toPaise(input)).toThrow(/Invalid money amount/);
  });
});

describe("checkout notes", () => {
  const cart = "gid://shopify/Cart/abc123?key=xyz";

  it("round-trips a real cart ID", () => {
    expect(decodeCheckoutNotes(encodeCheckoutNotes({ cartId: cart }))).toEqual({ cartId: cart, discountCode: null });
  });

  it("refuses to decode when the notes are missing, empty, or hold a non-cart ID", () => {
    expect(decodeCheckoutNotes(undefined)).toBeNull();
    expect(decodeCheckoutNotes({})).toBeNull();
    expect(decodeCheckoutNotes({ cart_id: "" })).toBeNull();
    expect(decodeCheckoutNotes({ cart_id: "gid://shopify/Order/1" })).toBeNull();
    expect(decodeCheckoutNotes({ cart_id: "gid://shopify/Cart/has space" })).toBeNull();
  });

  it("refuses to encode a cart ID longer than Razorpay allows", () => {
    expect(() => encodeCheckoutNotes({ cartId: "gid://shopify/Cart/" + "a".repeat(MAX_NOTE_VALUE) })).toThrow(/longer than/);
  });
});

describe("rate limiter", () => {
  it("allows five requests then blocks, with a retry time", () => {
    const ip = "edge-1";
    const t = 1_000_000;
    for (let i = 0; i < 5; i++) expect(checkRateLimit(ip, t).allowed).toBe(true);
    const blocked = checkRateLimit(ip, t);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBe(600);
  });

  it("opens a new window exactly when the old one ends", () => {
    const ip = "edge-2";
    const t = 2_000_000;
    for (let i = 0; i < 5; i++) checkRateLimit(ip, t);
    expect(checkRateLimit(ip, t + 600_000).allowed).toBe(true);
  });

  it("removes expired clients once many have been seen, so memory stays bounded", () => {
    const start = 10_000_000;
    for (let i = 0; i < 5001; i++) checkRateLimit(`flood-${i}`, start);
    expect(rateLimitStoreSize()).toBeGreaterThan(5000);
    // Well after every window has ended, a new request triggers cleanup of the old entries.
    checkRateLimit("fresh-client", start + 700_000);
    expect(rateLimitStoreSize()).toBeLessThan(10);
  });

  it("counts each client separately", () => {
    const t = 3_000_000;
    for (let i = 0; i < 5; i++) checkRateLimit("edge-3a", t);
    expect(checkRateLimit("edge-3a", t).allowed).toBe(false);
    expect(checkRateLimit("edge-3b", t).allowed).toBe(true);
  });

  it("rounds the retry time up, so a client is never told to retry too early", () => {
    const ip = "edge-4";
    const t = 4_000_000;
    for (let i = 0; i < 5; i++) checkRateLimit(ip, t);
    expect(checkRateLimit(ip, t + 1).retryAfterSec).toBe(600);
    expect(checkRateLimit(ip, t + 599_500).retryAfterSec).toBe(1);
  });
});

describe("AWB validation", () => {
  it.each([
    ["12345678", true],
    ["12345678901234567890", true],
    ["  12345678  ", true],
    ["1234567", false],
    ["123456789012345678901", false],
    ["1234-5678", false],
    ["12345678;DROP", false],
    ["", false],
  ])("%j → %s", (awb, valid) => {
    expect(isValidAwb(awb)).toBe(valid);
  });
});

describe("Delhivery tracking response edge cases", () => {
  it("reports not found for an empty list, without throwing", () => {
    expect(parseTrackingResponse({ ShipmentData: [] }, "12345678")).toMatchObject({ found: false, scans: [] });
  });

  it("falls back to the requested AWB when the shipment has none", () => {
    const r = parseTrackingResponse({ ShipmentData: [{ Shipment: { Status: { Status: "Delivered" } } }] }, "12345678");
    expect(r.awb).toBe("12345678");
  });

  it("treats a shipment with no scans as having an empty history", () => {
    const r = parseTrackingResponse({ ShipmentData: [{ Shipment: { Status: { Status: "Manifested" } } }] }, "12345678");
    expect(r.scans).toEqual([]);
  });

  it("lists scans newest first and does not fail when two scans share a time", () => {
    const scan = (time: string, loc: string) => ({ ScanDetail: { ScanDateTime: time, ScannedLocation: loc, Scan: "x" } });
    const r = parseTrackingResponse(
      { ShipmentData: [{ Shipment: { Scans: [scan("2026-12-01T10:00:00", "A"), scan("2026-12-02T10:00:00", "B"), scan("2026-12-01T10:00:00", "C")] } }] },
      "12345678"
    );
    expect(r.scans[0].location).toBe("B");
    expect(r.scans).toHaveLength(3);
  });

  it("keeps the original order for scans with equal times, and for times it cannot read", () => {
    const scan = (time: string, loc: string) => ({ ScanDetail: { ScanDateTime: time, ScannedLocation: loc, Scan: "x" } });
    const same = parseTrackingResponse(
      { ShipmentData: [{ Shipment: { Scans: [scan("2026-12-01T10:00:00", "A"), scan("2026-12-01T10:00:00", "B")] } }] },
      "12345678"
    );
    expect(same.scans.map((s) => s.location)).toEqual(["A", "B"]);
    const unreadable = parseTrackingResponse(
      { ShipmentData: [{ Shipment: { Scans: [scan("01-12-2026", "X"), scan("2026-12-02T10:00:00", "Y")] } }] },
      "12345678"
    );
    expect(unreadable.scans).toHaveLength(2);
  });

  it("turns a Delhivery error message into a non-retryable error", () => {
    try {
      parseTrackingResponse({ Error: "Invalid token" }, "12345678");
      throw new Error("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(DelhiveryError);
      expect((e as DelhiveryError).retryable).toBe(false);
    }
  });

  it("treats a non-object body as retryable", () => {
    expect(() => parseTrackingResponse("<html>", "12345678")).toThrow(DelhiveryError);
  });
});

describe("phone numbers for shipments", () => {
  it.each([
    ["+91-98765-43210", "9876543210"],
    ["919876543210", "9876543210"],
    ["0 98765 43210", "9876543210"],
    ["+91 98765 43210", "9876543210"],
  ])("normalises %j", (raw, expected) => {
    expect(normaliseIndianPhone(raw)).toBe(expected);
  });

  it.each(["5876543210", "987654321", "", "abcdefghij"])("rejects %j", (raw) => {
    expect(normaliseIndianPhone(raw)).toBeNull();
  });
});

describe("shipment order validation edges", () => {
  const base: ShipmentOrder = {
    orderName: "#1042",
    customerName: "Asha",
    phone: "9876543210",
    address1: "12 MG Road",
    city: "Chennai",
    state: "Tamil Nadu",
    pin: "600001",
    codAmountRupees: 0,
    totalRupees: 999,
    paymentMode: "Prepaid",
    productsDesc: "Mirror",
    quantity: 1,
    weightGrams: 1200,
  };

  it("rejects zero or negative weight", () => {
    expect(() => validateShipmentOrder({ ...base, weightGrams: 0 })).toThrow(/weight/);
    expect(() => validateShipmentOrder({ ...base, weightGrams: -5 })).toThrow(/weight/);
  });

  it("rejects a fractional quantity", () => {
    expect(() => validateShipmentOrder({ ...base, quantity: 1.5 })).toThrow(/Quantity/);
  });

  it("rejects a PIN that starts with zero", () => {
    expect(() => validateShipmentOrder({ ...base, pin: "012345" })).toThrow(/PIN/);
  });

  it("accepts a COD order whose collect amount equals the total", () => {
    expect(() => validateShipmentOrder({ ...base, paymentMode: "COD", codAmountRupees: 999 })).not.toThrow();
  });
});

describe("shipping info (free delivery) edges", () => {
  it("accepts a PIN with surrounding spaces", () => {
    const info = buildShippingInfo([{ id: "a", zipcode: " 600001 " }]);
    expect(info.addresses[0].shipping_methods[0].serviceable).toBe(true);
  });

  it("refuses a PIN that is missing", () => {
    const info = buildShippingInfo([{ id: "a" }]);
    expect(info.addresses[0].shipping_methods[0].serviceable).toBe(false);
  });

  it("refuses a non-Indian country even with a valid-looking PIN", () => {
    const info = buildShippingInfo([{ id: "a", zipcode: "600001", country: "US" }]);
    expect(info.addresses[0].shipping_methods[0].serviceable).toBe(false);
  });

  it("refuses a PIN starting with zero", () => {
    const info = buildShippingInfo([{ id: "a", zipcode: "000000" }]);
    expect(info.addresses[0].shipping_methods[0].serviceable).toBe(false);
  });

  it("always returns the same free fee, whatever the address", () => {
    const info = buildShippingInfo([{ id: "a", zipcode: "600001" }, { id: "b", zipcode: "110001" }]);
    for (const a of info.addresses) expect(a.shipping_methods[0].shipping_fee).toBe(0);
  });
});

describe("tracking location names", () => {
  it("handles a location with no state in brackets", () => {
    expect(cleanLocationName("Mumbai_Hub")).toBe("Mumbai Hub, India");
    expect(candidatesFor("Mumbai_Hub")).toEqual(["Mumbai Hub, India"]);
  });

  it("returns nothing for a blank name", () => {
    expect(cleanLocationName("   ")).toBe("");
  });
});
