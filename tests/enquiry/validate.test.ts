import { describe, it, expect } from "vitest";
import { validateEnquiry, normalizePhone } from "@/lib/enquiry/validate";

const KEY = "3f2b7c1e-9a4d-4b8e-8f10-2c5d6e7f8a9b";
const base = {
  name: "Asha Rao",
  phone: "+91 98765 43210",
  email: "",
  productPreference: "custom-mirrors" as const,
  purchaseIntent: "ready-to-order" as const,
  idempotencyKey: KEY,
  website: "",
};

describe("normalizePhone", () => {
  it("strips spaces, dashes and brackets", () => {
    expect(normalizePhone("+91 (98765) 43-210")).toBe("+919876543210");
  });
});

describe("validateEnquiry", () => {
  it("accepts a complete enquiry and returns E.164 phone", () => {
    const r = validateEnquiry(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.phone).toBe("+919876543210");
      expect(r.value.email).toBeNull();
    }
  });

  it("requires a phone number with country code", () => {
    const r = validateEnquiry({ ...base, phone: "9876543210" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.phone).toBeTruthy();
  });

  it("rejects an impossible phone number", () => {
    const r = validateEnquiry({ ...base, phone: "+91 123" });
    expect(r.ok).toBe(false);
  });

  it("requires a name", () => {
    const r = validateEnquiry({ ...base, name: " " });
    expect(!r.ok && r.errors.name).toBeTruthy();
  });

  it("does not force email, but validates it when given", () => {
    expect(validateEnquiry({ ...base, email: "" }).ok).toBe(true);
    const bad = validateEnquiry({ ...base, email: "not-an-email" });
    expect(!bad.ok && bad.errors.email).toBeTruthy();
    const good = validateEnquiry({ ...base, email: "Asha@Example.com" });
    expect(good.ok && good.value.email).toBe("asha@example.com");
  });

  it("requires both dropdowns to hold a known option", () => {
    const r = validateEnquiry({ ...base, productPreference: "" as never, purchaseIntent: "nope" as never });
    expect(!r.ok && r.errors.productPreference).toBeTruthy();
    expect(!r.ok && r.errors.purchaseIntent).toBeTruthy();
  });

  it("flags a filled honeypot", () => {
    const r = validateEnquiry({ ...base, website: "http://spam.example" });
    expect(!r.ok && r.errors.website).toBeTruthy();
  });

  it("requires a valid submission key", () => {
    const r = validateEnquiry({ ...base, idempotencyKey: "abc" });
    expect(!r.ok && r.errors.idempotencyKey).toBeTruthy();
  });
});
