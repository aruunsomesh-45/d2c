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
  lines: { variantId: string; quantity: number; unitPaise?: number; properties?: { name: string; value: string }[] }[];
  /** Delivery charge paid on top of the cart (shipping, plus COD fee for COD). Recorded as a shipping line. */
  deliveryPaise?: number;
  /** One-time discount applied to the cart. Recorded on the order so the order total equals the amount paid. */
  discount?: { code: string; amountPaise: number };
  /** A pre-order: only the deposit is paid now. The order total stays the full price, so Shopify shows the balance as due. */
  preorder?: boolean;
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

/** Pure: builds the order part of the Shopify orderCreate request. Exported so the rules can be tested without a network call. */
export function buildShopifyOrderInput(input: PaidOrderInput) {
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
  const delivery = input.deliveryPaise && input.deliveryPaise > 0 ? input.deliveryPaise : 0;

  const customNotes = input.lines
    .flatMap((l, idx) =>
      (l.properties ?? []).map((p) => `[Item ${idx + 1}] ${p.name}: ${p.value}`)
    )
    .join("\n");
  const baseNote = `Razorpay order ${input.razorpayOrderId}, payment ${input.razorpayPaymentId}`;
  const fullNote = customNotes ? `${baseNote}\n\nCustomizations:\n${customNotes}` : baseNote;

  return {
    // The email is optional: Magic Checkout does not always return one. The order is still created without it.
    phone: input.shipping.phone,
    ...(input.email ? { email: input.email } : {}),
    customer: { toUpsert: input.email ? { email: input.email } : { phone: input.shipping.phone } },
    sourceIdentifier: input.razorpayPaymentId,
    lineItems: input.lines.map((l) => ({
      variantId: l.variantId,
      quantity: l.quantity,
      requiresShipping: true,
      ...(l.unitPaise !== undefined ? { priceSet: { shopMoney: {
        amount: (l.unitPaise / 100).toFixed(2), currencyCode: "INR",
      } } } : {}),
      ...(l.properties?.length ? { properties: l.properties } : {}),
    })),
    // Shipping and COD fees are recorded as a shipping line, so the Shopify total equals the amount the customer paid.
    ...(delivery > 0
      ? {
          shippingLines: [
            {
              title: "Delivery",
              priceSet: { shopMoney: { amount: (delivery / 100).toFixed(2), currencyCode: "INR" } },
            },
          ],
        }
      : {}),
    ...(input.discount && input.discount.amountPaise > 0
      ? {
          discountCode: {
            itemFixedDiscountCode: {
              code: input.discount.code,
              amountSet: { shopMoney: { amount: (input.discount.amountPaise / 100).toFixed(2), currencyCode: "INR" } },
            },
          },
        }
      : {}),
    shippingAddress: address,
    billingAddress: address,
    tags: ["Razorpay", "Magic Checkout", ...(input.preorder ? ["Pre-order"] : [])],
    note: fullNote,
    transactions: [
      {
        kind: "SALE",
        status: "SUCCESS",
        gateway: "razorpay",
        // Shopify's transaction input takes the amount as a money object (amountSet), not a plain "amount" field.
        amountSet: { shopMoney: { amount: (input.amountPaise / 100).toFixed(2), currencyCode: "INR" } },
        authorizationCode: input.razorpayPaymentId,
      },
    ],
  };
}

/**
 * Creates a paid Shopify order for a payment Razorpay has already confirmed.
 * The durable checkout claim is required before this call. The API key is a second defence.
 */
export async function createPaidShopifyOrder(input: PaidOrderInput): Promise<CreatedOrder> {
  const data = await adminGraphql<{
    orderCreate: { order: CreatedOrder | null; userErrors: { field: string[] | null; message: string }[] };
  }>(ORDER_CREATE, {
    idempotencyKey: `razorpay-${input.razorpayPaymentId}`,
    // Without this, Shopify does not reduce stock for the sold items. DECREMENT_OBEYING_POLICY reduces stock of
    // tracked variants and respects each variant's "continue selling when out of stock" setting.
    options: {
      // Shopify sends the customer's order confirmation only when there is an email address to send it to.
      sendReceipt: Boolean(input.email),
      sendFulfillmentReceipt: false,
      inventoryBehaviour: "DECREMENT_OBEYING_POLICY",
    },
    order: buildShopifyOrderInput(input),
  });

  const { order, userErrors } = data.orderCreate;
  if (userErrors.length || !order) {
    throw new Error(`Shopify order was not created: ${userErrors[0]?.message ?? "unknown error"}`);
  }
  return order;
}
