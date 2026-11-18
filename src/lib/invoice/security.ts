import crypto from "crypto";

const DEFAULT_SECRET =
  process.env.INVOICE_SECURITY_SECRET ||
  process.env.REVALIDATION_SECRET_TOKEN ||
  "juztmirrors_default_invoice_hmac_secret_2026";

/**
 * Generate a cryptographically signed, expiring access token for an invoice.
 * Token structure: base64url(payload) + "." + base64url(signature)
 */
export function generateInvoiceAccessToken(
  invoiceId: string,
  shopifyOrderId: string,
  expiryDays: number = 30
): { token: string; expiresAt: string } {
  const expiresAtMs = Date.now() + expiryDays * 24 * 60 * 60 * 1000;
  const expiresAt = new Date(expiresAtMs).toISOString();

  const payload = JSON.stringify({
    invoiceId,
    shopifyOrderId,
    exp: expiresAtMs,
  });

  const payloadB64 = Buffer.from(payload).toString("base64url");
  const signature = crypto
    .createHmac("sha256", DEFAULT_SECRET)
    .update(payloadB64)
    .digest("base64url");

  return {
    token: `${payloadB64}.${signature}`,
    expiresAt,
  };
}

/**
 * Verify that a token is valid, has not expired, and matches the requested invoice.
 */
export function verifyInvoiceAccessToken(
  token: string | null | undefined,
  expectedInvoiceId: string
): { isValid: boolean; reason?: string } {
  if (!token) {
    return { isValid: false, reason: "Missing security authorization token." };
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return { isValid: false, reason: "Malformed authorization token structure." };
  }

  const [payloadB64, signature] = parts;

  // Verify HMAC signature with timing-safe comparison
  const expectedSignature = crypto
    .createHmac("sha256", DEFAULT_SECRET)
    .update(payloadB64)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { isValid: false, reason: "Invalid cryptographic signature." };
  }

  try {
    const jsonStr = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const payload = JSON.parse(jsonStr) as {
      invoiceId: string;
      shopifyOrderId: string;
      exp: number;
    };

    if (Date.now() > payload.exp) {
      return {
        isValid: false,
        reason: "Access token has expired. Please request a refreshed link.",
      };
    }

    if (payload.invoiceId !== expectedInvoiceId) {
      return {
        isValid: false,
        reason: "Token scope mismatch for the requested invoice.",
      };
    }

    return { isValid: true };
  } catch {
    return { isValid: false, reason: "Unable to parse authorization payload." };
  }
}

/**
 * Verify Shopify Webhook HMAC header (X-Shopify-Hmac-Sha256)
 */
export function verifyShopifyWebhookHmac(
  rawBody: string | Buffer,
  hmacHeader: string | null | undefined,
  secret?: string
): boolean {
  if (!hmacHeader) return false;

  const webhookSecret = secret || process.env.SHOPIFY_WEBHOOK_SECRET || DEFAULT_SECRET;

  const calculatedHmac = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("base64");

  const calcBuf = Buffer.from(calculatedHmac, "utf8");
  const headerBuf = Buffer.from(hmacHeader, "utf8");

  if (calcBuf.length !== headerBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(calcBuf, headerBuf);
}
