import { describe, it, expect } from "vitest";
import { validateShipping } from "@/lib/checkout/shipping";

const good = {
  name: "Asha Rao",
  email: "Asha@Example.com",
  phone: "+91 98765 43210",
  address1: "12 MG Road, Indiranagar",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560038",
};

describe("validateShipping", () => {
  it("accepts a complete address and normalises phone and email", () => {
    const r = validateShipping(good);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.phone).toBe("+919876543210");
      expect(r.value.email).toBe("asha@example.com");
    }
  });

  it("requires an email, because the order confirmation goes there", () => {
    const r = validateShipping({ ...good, email: "" });
    expect(!r.ok && r.errors.email).toBeTruthy();
  });

  it("rejects a PIN code that is not six digits starting from 1-9", () => {
    expect(!validateShipping({ ...good, pincode: "012345" }).ok).toBe(true);
    expect(!validateShipping({ ...good, pincode: "12345" }).ok).toBe(true);
    expect(validateShipping({ ...good, pincode: "560038" }).ok).toBe(true);
  });

  it("requires a phone number with country code", () => {
    const r = validateShipping({ ...good, phone: "9876543210" });
    expect(!r.ok && r.errors.phone).toBeTruthy();
  });

  it("reports every missing field at once", () => {
    const r = validateShipping({});
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(["address1", "city", "email", "name", "phone", "pincode", "state"]);
  });

  it("keeps address line 2 optional", () => {
    const r = validateShipping({ ...good, address2: "" });
    expect(r.ok && r.value.address2).toBeUndefined();
  });
});
