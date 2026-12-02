import { describe, it, expect } from "vitest";
import { buildShippingInfo, FREE_DELIVERY_METHOD } from "@/lib/checkout/shippingInfo";

describe("buildShippingInfo (free delivery)", () => {
  it("offers the free method with zero fee for an Indian PIN code", () => {
    const r = buildShippingInfo([{ id: "a1", zipcode: "560038", country: "IN" }]);
    expect(r.addresses[0].shipping_methods[0]).toMatchObject({ id: FREE_DELIVERY_METHOD.id, serviceable: true, shipping_fee: 0, cod: false, cod_fee: 0 });
  });

  it("marks a non-Indian address as not serviceable", () => {
    const r = buildShippingInfo([{ id: "a2", zipcode: "10001", country: "US" }]);
    expect(r.addresses[0].shipping_methods[0].serviceable).toBe(false);
  });

  it("marks an invalid PIN code as not serviceable", () => {
    const r = buildShippingInfo([{ id: "a3", zipcode: "012345", country: "IN" }]);
    expect(r.addresses[0].shipping_methods[0].serviceable).toBe(false);
  });

  it("answers every address in the request, keeping the order", () => {
    const r = buildShippingInfo([{ id: "x", zipcode: "400001", country: "IN" }, { id: "y", zipcode: "110001", country: "IN" }]);
    expect(r.addresses.map((a) => a.id)).toEqual(["x", "y"]);
  });
});
