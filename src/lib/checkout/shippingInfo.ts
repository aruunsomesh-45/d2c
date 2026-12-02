// Free delivery across India. Razorpay's Magic Checkout asks this endpoint which delivery options an address has.
// Every serviceable Indian address gets the same free option. Nothing here reads or stores the customer's details.

export const FREE_DELIVERY_METHOD = {
  id: "free-express",
  name: "Free express delivery",
  description: "Delivered across India at no extra cost",
  cod: false,
  cod_fee: 0,
  shipping_fee: 0,
} as const;

export interface ShippingAddressRequest {
  id: string;
  zipcode?: string;
  state_code?: string;
  country?: string;
}

const INDIA_PIN = /^[1-9]\d{5}$/;

export function buildShippingInfo(addresses: ShippingAddressRequest[]) {
  return {
    addresses: addresses.map((a) => {
      const serviceable = (a.country ?? "IN").toUpperCase() === "IN" && INDIA_PIN.test(String(a.zipcode ?? "").trim());
      return {
        id: a.id,
        zipcode: a.zipcode ?? "",
        country: a.country ?? "IN",
        shipping_methods: [{ ...FREE_DELIVERY_METHOD, serviceable }],
      };
    }),
  };
}
