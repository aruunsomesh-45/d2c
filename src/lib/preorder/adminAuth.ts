// Pre-order admin routes move money, so they need a secret. Compared in constant time. Fails closed if the secret
// is missing or too short.
import { timingSafeEqual } from "node:crypto";

export function isPreorderAdminRequest(req: Request): boolean {
  const secret = process.env.PREORDER_ADMIN_SECRET;
  if (!secret || secret.length < 24) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  return expected.length === got.length && timingSafeEqual(expected, got);
}
