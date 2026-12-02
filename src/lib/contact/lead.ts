import { randomUUID } from "node:crypto";
import { adminGraphql } from "@/lib/shopify/admin";

export const CONTACT_LEAD_TAG = "Just Mirrors Lead";
export const ENQUIRY_TYPE = "just_mirrors_enquiry";

export interface ContactLead {
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string; // which form sent it, for example "custom-quote" or "footer-newsletter"
}

type FetchLike = Parameters<typeof adminGraphql>[2];

const CUSTOMER_SET = /* GraphQL */ `
  mutation customerSet($input: CustomerSetInput!, $identifier: CustomerSetIdentifiers) {
    customerSet(input: $input, identifier: $identifier) {
      customer { id }
      userErrors { field message }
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
      userErrors { field message }
    }
  }
`;

/**
 * Saves a contact-form lead to Shopify: the customer (found or created by email), the lead tag, and one enquiry
 * record linked to that customer. No marketing consent is ever set. Resolves only after Shopify confirms.
 */
export async function saveContactLead(lead: ContactLead, fetchImpl?: FetchLike): Promise<{ customerId: string; enquiryId: string }> {
  const parts = lead.name.trim().split(/\s+/);
  const firstName = parts[0];
  const lastName = parts.slice(1).join(" ") || undefined;

  const customer = await adminGraphql<{
    customerSet: { customer: { id: string } | null; userErrors: { message: string }[] };
  }>(
    CUSTOMER_SET,
    { identifier: { email: lead.email }, input: { email: lead.email, firstName, lastName } },
    fetchImpl
  );
  const customerId = customer.customerSet.customer?.id;
  if (customer.customerSet.userErrors.length || !customerId) {
    throw new Error(`Customer save failed: ${customer.customerSet.userErrors[0]?.message ?? "unknown"}`);
  }

  const tagged = await adminGraphql<{ tagsAdd: { userErrors: { message: string }[] } }>(
    TAGS_ADD,
    { id: customerId, tags: [CONTACT_LEAD_TAG] },
    fetchImpl
  );
  if (tagged.tagsAdd.userErrors.length) {
    throw new Error(`Lead tag failed: ${tagged.tagsAdd.userErrors[0].message}`);
  }

  const record = await adminGraphql<{
    metaobjectUpsert: { metaobject: { id: string } | null; userErrors: { message: string }[] };
  }>(
    METAOBJECT_UPSERT,
    {
      // A new handle per submission: every submission is its own record and nothing is overwritten.
      handle: { type: ENQUIRY_TYPE, handle: `contact-${randomUUID()}` },
      metaobject: {
        fields: [
          { key: "customer_name", value: lead.name.trim() },
          { key: "customer_email", value: lead.email },
          { key: "customer_reference", value: customerId },
          { key: "enquiry_subject", value: lead.subject },
          { key: "enquiry_message", value: lead.message },
          { key: "enquiry_source", value: lead.source },
          { key: "submission_date", value: new Date().toISOString() },
          { key: "enquiry_status", value: "new" },
        ],
      },
    },
    fetchImpl
  );
  const enquiry = record.metaobjectUpsert.metaobject;
  if (record.metaobjectUpsert.userErrors.length || !enquiry) {
    throw new Error(`Enquiry save failed: ${record.metaobjectUpsert.userErrors[0]?.message ?? "unknown"}`);
  }
  return { customerId, enquiryId: enquiry.id };
}
