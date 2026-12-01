import { adminGraphql } from "./admin";

export interface PaidOrderShipping {
  name: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PaidOrderInput {
  razorpayPaymentId: string;
  razorpayOrderId: string;
  email: string;
  shipping: PaidOrderShipping;
  lines: { variantId: string; quantity: number }[];
  amountPaise: number;
  currency: "INR";
}

export interface CreatedOrder {
  id: string;
  name: string;
}

const ORDER_CREATE = /* GraphQL */ `
  mutation orderCreate($order: OrderCreateOrderInput!, $options: OrderCreateOptionsInput, $idempotencyKey: String!) {
    orderCreate(order: $order, options: $options) @idempotent(key: $idempotencyKey) {
      order { id name }
      userErrors { field message }
    }
  }
`;

/** Splits "Asha Rao" into first and last name. Shopify needs both fields. */
function splitName(full: string) {
  const [first, ...rest] = full.trim().split(/\s+/);
  return { firstName: first, lastName: rest.join(" ") || "-" };
}

/**
 * Creates a paid Shopify order for a payment Razorpay has already confirmed.
 * The idempotency key is the Razorpay payment ID: retrying the same payment returns the same order and never
 * creates a second one. The transaction is recorded as a successful Razorpay sale.
 */
export async function createPaidShopifyOrder(input: PaidOrderInput): Promise<CreatedOrder> {
  const { firstName, lastName } = splitName(input.shipping.name);
  const address = {
    firstName,
    lastName,
    address1: input.shipping.address1,
    address2: input.shipping.address2,
    city: input.shipping.city,
    province: input.shipping.state,
    zip: input.shipping.pincode,
    countryCode: "IN",
    phone: input.shipping.phone,
  };
  const amount = (input.amountPaise / 100).toFixed(2);

  const data = await adminGraphql<{
    orderCreate: { order: CreatedOrder | null; userErrors: { field: string[] | null; message: string }[] };
  }>(ORDER_CREATE, {
    idempotencyKey: `razorpay-${input.razorpayPaymentId}`,
    options: { sendReceipt: false, sendFulfillmentReceipt: false },
    order: {
      email: input.email,
      lineItems: input.lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
      shippingAddress: address,
      billingAddress: address,
      tags: ["Razorpay", "Magic Checkout"],
      note: `Razorpay order ${input.razorpayOrderId}, payment ${input.razorpayPaymentId}`,
      transactions: [
        {
          kind: "SALE",
          status: "SUCCESS",
          gateway: "razorpay",
          amount,
          authorizationCode: input.razorpayPaymentId,
        },
      ],
    },
  });

  const { order, userErrors } = data.orderCreate;
  if (userErrors.length || !order) {
    throw new Error(`Shopify order was not created: ${userErrors[0]?.message ?? "unknown error"}`);
  }
  return order;
}
