// One-time discount codes. Each code is claimed once by creating a Shopify metaobject whose handle is the code.
// Shopify refuses a second record with the same handle, so two payments cannot both claim the same code.
// Server-only (uses the Shopify Admin API).

import { adminGraphql } from "@/lib/shopify/admin";

export const REDEMPTION_TYPE = "discount_redemption";

type FetchLike = Parameters<typeof adminGraphql>[2];

export type ClaimResult = { ok: true } | { ok: false; reason: "already_used" | "error"; message: string };

/** Handles are lowercase; Shopify rejects anything outside letters, digits and dashes. */
export function redemptionHandle(code: string): string {
  return `code-${code.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`;
}

const CREATE = /* GraphQL */ `
  mutation redeemCode($metaobject: MetaobjectCreateInput!) {
    metaobjectCreate(metaobject: $metaobject) {
      metaobject { id handle }
      userErrors { field message code }
    }
  }
`;

const BY_HANDLE = /* GraphQL */ `
  query redemptionByHandle($handle: MetaobjectHandleInput!) {
    metaobjectByHandle(handle: $handle) { id fields { key value } }
  }
`;

const DELETE = /* GraphQL */ `
  mutation releaseCode($id: ID!) {
    metaobjectDelete(id: $id) { userErrors { field message } }
  }
`;

/** Claims a code for one payment. The same payment may claim it again (safe retry). Another payment cannot. */
export async function claimDiscountCode(code: string, paymentId: string, fetchImpl?: FetchLike): Promise<ClaimResult> {
  try {
    const data = await adminGraphql<{
      metaobjectCreate: { metaobject: { id: string } | null; userErrors: { message: string; code?: string }[] };
    }>(
      CREATE,
      {
        metaobject: {
          type: REDEMPTION_TYPE,
          handle: redemptionHandle(code),
          fields: [
            { key: "code", value: code },
            { key: "payment_id", value: paymentId },
            { key: "redeemed_at", value: new Date().toISOString() },
          ],
        },
      },
      fetchImpl
    );
    if (data.metaobjectCreate.metaobject) return { ok: true };
    const taken = data.metaobjectCreate.userErrors.some((e) => /taken|already|exists|unique/i.test(e.message));
    if (!taken) return { ok: false, reason: "error", message: data.metaobjectCreate.userErrors[0]?.message ?? "Could not record the discount" };

    // The handle is taken: this is fine only if the same payment already claimed it.
    const existing = await findRedemption(code, fetchImpl);
    if (existing?.paymentId === paymentId) return { ok: true };
    return { ok: false, reason: "already_used", message: "This discount code has already been used." };
  } catch (error) {
    return { ok: false, reason: "error", message: error instanceof Error ? error.message : "Could not record the discount" };
  }
}

/** Returns the redemption record for a code, or null if the code has never been used. */
export async function findRedemption(code: string, fetchImpl?: FetchLike): Promise<{ id: string; paymentId: string } | null> {
  const data = await adminGraphql<{
    metaobjectByHandle: { id: string; fields: { key: string; value: string | null }[] } | null;
  }>(BY_HANDLE, { handle: { type: REDEMPTION_TYPE, handle: redemptionHandle(code) } }, fetchImpl);
  const m = data.metaobjectByHandle;
  if (!m) return null;
  const paymentId = m.fields.find((f) => f.key === "payment_id")?.value ?? "";
  return { id: m.id, paymentId };
}

/** Frees a code again, for example when the order could not be created and the payment is refunded. Only the claiming payment can release it. */
export async function releaseDiscountCode(code: string, paymentId: string, fetchImpl?: FetchLike): Promise<boolean> {
  const existing = await findRedemption(code, fetchImpl);
  if (!existing || existing.paymentId !== paymentId) return false;
  const data = await adminGraphql<{ metaobjectDelete: { userErrors: { message: string }[] } }>(DELETE, { id: existing.id }, fetchImpl);
  return data.metaobjectDelete.userErrors.length === 0;
}
