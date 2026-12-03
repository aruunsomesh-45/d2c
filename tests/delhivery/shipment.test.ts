import { describe, it, expect, vi } from "vitest";
import {
  buildShipmentBody,
  buildShipmentData,
  createDelhiveryShipment,
  normaliseIndianPhone,
  parseShipmentResponse,
  shipmentEnvFrom,
  validateShipmentOrder,
  type ShipmentOrder,
} from "@/lib/delhivery/shipment";
import { DelhiveryError } from "@/lib/delhivery/track";

const order: ShipmentOrder = {
  orderName: "#1042",
  customerName: "Asha Rao",
  phone: "+91 98765 43210",
  address1: "12 MG Road",
  address2: "Near the park",
  city: "Chennai",
  state: "Tamil Nadu",
  pin: "600001",
  codAmountRupees: 0,
  totalRupees: 2499,
  paymentMode: "Prepaid",
  productsDesc: "Convex mirror & frame",
  quantity: 1,
  weightGrams: 1200,
};

const env = { apiToken: "test-token", baseUrl: "https://staging-express.delhivery.com", pickupLocation: "JuztMirrors Studio" };

describe("normaliseIndianPhone", () => {
  it("strips the country code and spaces", () => {
    expect(normaliseIndianPhone("+91 98765 43210")).toBe("9876543210");
    expect(normaliseIndianPhone("09876543210")).toBe("9876543210");
  });

  it("rejects numbers that are not Indian mobiles", () => {
    expect(normaliseIndianPhone("12345")).toBeNull();
    expect(normaliseIndianPhone("5876543210")).toBeNull();
  });
});

describe("validateShipmentOrder", () => {
  it("accepts a complete prepaid order", () => {
    expect(validateShipmentOrder(order)).toBe("9876543210");
  });

  it("rejects a bad PIN code, which is mandatory", () => {
    expect(() => validateShipmentOrder({ ...order, pin: "012345" })).toThrow(DelhiveryError);
    expect(() => validateShipmentOrder({ ...order, pin: "12345" })).toThrow(DelhiveryError);
  });

  it("rejects a missing address", () => {
    expect(() => validateShipmentOrder({ ...order, address1: "  " })).toThrow(/Address is required/);
  });

  it("requires COD amount to equal the total", () => {
    expect(() => validateShipmentOrder({ ...order, paymentMode: "COD", codAmountRupees: 100 })).toThrow(/COD amount/);
    expect(() => validateShipmentOrder({ ...order, paymentMode: "COD", codAmountRupees: 2499 })).not.toThrow();
  });

  it("never marks validation errors as retryable", () => {
    try {
      validateShipmentOrder({ ...order, pin: "" });
    } catch (error) {
      expect((error as DelhiveryError).retryable).toBe(false);
    }
  });
});

describe("buildShipmentData", () => {
  it("joins address lines and sets the pickup warehouse name exactly", () => {
    const data = buildShipmentData(order, env.pickupLocation) as {
      pickup_location: { name: string };
      shipments: Array<Record<string, unknown>>;
    };
    expect(data.pickup_location.name).toBe("JuztMirrors Studio");
    expect(data.shipments[0]).toMatchObject({
      add: "12 MG Road, Near the park",
      pin: "600001",
      phone: "9876543210",
      country: "India",
      payment_mode: "Prepaid",
      order: "#1042",
    });
  });
});

describe("buildShipmentBody", () => {
  it("sends format=json and a URL-encoded data field, so & in product names is safe", () => {
    const body = buildShipmentBody(buildShipmentData(order, env.pickupLocation));
    expect(body.startsWith("format=json&data=")).toBe(true);
    const encoded = body.slice("format=json&data=".length);
    expect(encoded).not.toContain("&");
    const decoded = JSON.parse(decodeURIComponent(encoded));
    expect(decoded.shipments[0].products_desc).toBe("Convex mirror & frame");
  });
});

describe("parseShipmentResponse", () => {
  it("returns the waybill from a successful response", () => {
    expect(parseShipmentResponse({ success: true, packages: [{ waybill: " 1234567890 " }] }, "#1042")).toEqual({
      waybill: "1234567890",
      orderReference: "#1042",
    });
  });

  it("throws when the waybill is missing, instead of guessing", () => {
    expect(() => parseShipmentResponse({ success: true, packages: [] }, "#1042")).toThrow(/did not include a waybill/);
    expect(() => parseShipmentResponse({ success: true }, "#1042")).toThrow(DelhiveryError);
  });

  it("reports a rejected shipment as non-retryable", () => {
    try {
      parseShipmentResponse({ success: false, rmk: "Pin not serviceable" }, "#1042");
      throw new Error("should have thrown");
    } catch (error) {
      expect((error as DelhiveryError).message).toContain("Pin not serviceable");
      expect((error as DelhiveryError).retryable).toBe(false);
    }
  });
});

describe("shipmentEnvFrom", () => {
  it("fails loudly when the token or pickup name is missing", () => {
    expect(() => shipmentEnvFrom({})).toThrow(/DELHIVERY_API_TOKEN/);
    expect(() => shipmentEnvFrom({ DELHIVERY_API_TOKEN: "t" })).toThrow(/DELHIVERY_PICKUP_LOCATION/);
  });

  it("defaults the base URL to production", () => {
    expect(shipmentEnvFrom({ DELHIVERY_API_TOKEN: "t", DELHIVERY_PICKUP_LOCATION: "Studio" }).baseUrl).toBe(
      "https://track.delhivery.com"
    );
  });
});

describe("createDelhiveryShipment", () => {
  it("posts the form body with the token and returns the waybill", async () => {
    const f = vi.fn(async () => Response.json({ success: true, packages: [{ waybill: "1234567890" }] }));
    const result = await createDelhiveryShipment(order, env, f as never);
    expect(result.waybill).toBe("1234567890");
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://staging-express.delhivery.com/api/cmu/create.json");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe("Token test-token");
    expect(String(init.body)).toContain("format=json&data=");
  });

  it("retries on server errors and rate limits", async () => {
    const f = vi.fn(async () => new Response("busy", { status: 503 }));
    await expect(createDelhiveryShipment(order, env, f as never)).rejects.toMatchObject({ retryable: true });
    const g = vi.fn(async () => new Response("slow down", { status: 429 }));
    await expect(createDelhiveryShipment(order, env, g as never)).rejects.toMatchObject({ retryable: true });
  });

  it("does not retry a rejected request", async () => {
    const f = vi.fn(async () => new Response("bad", { status: 400 }));
    await expect(createDelhiveryShipment(order, env, f as never)).rejects.toMatchObject({ retryable: false });
  });

  it("does not call Delhivery when the order is invalid", async () => {
    const f = vi.fn();
    await expect(createDelhiveryShipment({ ...order, pin: "x" }, env, f as never)).rejects.toThrow(DelhiveryError);
    expect(f).not.toHaveBeenCalled();
  });

  it("treats a network failure as retryable", async () => {
    const f = vi.fn(async () => {
      throw new Error("socket hang up");
    });
    await expect(createDelhiveryShipment(order, env, f as never)).rejects.toMatchObject({ retryable: true });
  });
});
