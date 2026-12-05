import { adminGraphql } from "@/lib/shopify/admin";
import type { ValidEnquiry } from "./validate";
import { PRODUCT_PREFERENCES, PURCHASE_INTENTS } from "./options";

export const LEAD_TAG = "JUZT MIRRORS Lead";
export const ENQUIRY_TYPE = "just_mirrors_enquiry";

type FetchLike = Parameters<typeof adminGraphql>[2];

const CUSTOMER_SET = /* GraphQL */ `
  mutation customerSet($input: CustomerSetInput!, $identifier: CustomerSetIdentifiers) {
    customerSet(input: $input, identifier: $identifier) {
      customer { id }
      userErrors { field message code }
    }
  }
`;

const TAGS_ADD = /* GraphQL */ `
  mutation tagsAdd($id: ID!, $tags: [String!]!) {
    tagsAdd(id: $id, tags: $tags) {
      userErrors { field message }
    }
  }
`;

const METAOBJECT_UPSERT = /* GraphQL */ `
  mutation metaobjectUpsert($handle: MetaobjectHandleInput!, $metaobject: MetaobjectUpsertInput!) {
    metaobjectUpsert(handle: $handle, metaobject: $metaobject) {
      metaobject { id handle }
      userErrors { field message code }
    }
  }
`;

function splitName(full: string) {
  const [first, ...rest] = full.trim().split(/\s+/);
  return { firstName: first, lastName: rest.join(" ") || undefined };
}

/**
 * Finds the customer by phone (E.164) and creates them if they don't exist. Only the name is written,
 * and email only when the visitor gave one. No marketing consent is ever set. The lead tag is added without
 * removing other tags. Safe to retry: the same phone always maps to the same customer.
 */
export async function upsertLeadCustomer(enquiry: ValidEnquiry, fetchImpl?: FetchLike): Promise<string> {
  const { firstName, lastName } = splitName(enquiry.name);
  const data = await adminGraphql<{
    customerSet: { customer: { id: string } | null; userErrors: { message: string }[] };
  }>(
    CUSTOMER_SET,
    {
      identifier: { phone: enquiry.phone },
      input: {
        phone: enquiry.phone,
        firstName,
        lastName,
        ...(enquiry.email ? { email: enquiry.email } : {}),
      },
    },
    fetchImpl
  );

  const { customer, userErrors } = data.customerSet;
  if (userErrors.length || !customer) {
    throw new Error(`Customer save failed: ${userErrors[0]?.message ?? "unknown"}`);
  }

  const tagged = await adminGraphql<{ tagsAdd: { userErrors: { message: string }[] } }>(
    TAGS_ADD,
    { id: customer.id, tags: [LEAD_TAG] },
    fetchImpl
  );
  if (tagged.tagsAdd.userErrors.length) {
    throw new Error(`Lead tag failed: ${tagged.tagsAdd.userErrors[0].message}`);
  }

  return customer.id;
}

/**
 * Creates one enquiry record per submission. The handle is derived from the submission's idempotency key,
 * so a retry of the same submission updates that record instead of creating a second one.
 * A new submission has a new key, so earlier enquiries are never overwritten.
 */
export async function createEnquiryRecord(
  enquiry: ValidEnquiry,
  customerId: string,
  submittedAt: Date,
  fetchImpl?: FetchLike
): Promise<string> {
  const productLabel = PRODUCT_PREFERENCES.find((o) => o.value === enquiry.productPreference)?.label ?? enquiry.productPreference;
  const intentLabel = PURCHASE_INTENTS.find((o) => o.value === enquiry.purchaseIntent)?.label ?? enquiry.purchaseIntent;

  const fields = [
    { key: "customer_name", value: enquiry.name },
    { key: "customer_phone", value: enquiry.phone },
    { key: "customer_email", value: enquiry.email ?? "" },
    { key: "product_preference", value: productLabel },
    { key: "purchase_intent", value: intentLabel },
    { key: "customer_reference", value: customerId },
    { key: "submission_date", value: submittedAt.toISOString() },
    { key: "enquiry_status", value: "new" },
    { key: "idempotency_key", value: enquiry.idempotencyKey },
  ];

  const data = await adminGraphql<{
    metaobjectUpsert: { metaobject: { id: string } | null; userErrors: { message: string }[] };
  }>(
    METAOBJECT_UPSERT,
    {
      handle: { type: ENQUIRY_TYPE, handle: `enq-${enquiry.idempotencyKey}` },
      metaobject: { fields },
    },
    fetchImpl
  );

  const { metaobject, userErrors } = data.metaobjectUpsert;
  if (userErrors.length || !metaobject) {
    throw new Error(`Enquiry save failed: ${userErrors[0]?.message ?? "unknown"}`);
  }
  return metaobject.id;
}
