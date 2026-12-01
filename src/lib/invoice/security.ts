import crypto from "crypto";

/**
 * Signing secret for invoice tokens. There is deliberately NO built-in fallback: if the secret is missing,
 * tokens cannot be created or verified (fail closed). Set INVOICE_SECURITY_SECRET in the environment.
 */
function getInvoiceSecret(): string | null {
  const secret = process.env.INVOICE_SECURITY_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

/**
 * Generate a cryptographically signed, expiring access token for an invoice.
 * Token structure: base64url(payload) + "." + base64url(signature)
 */
export function generateInvoiceAccessToken(
  invoiceId: string,
  shopifyOrderId: string,
  expiryDays: number = 30
): { token: string; expiresAt: string } {
  const secret = getInvoiceSecret();
  if (!secret) {
    throw new Error("INVOICE_SECURITY_SECRET is not configured (must be at least 32 characters)");
  }
  const expiresAtMs = Date.now() + expiryDays * 24 * 60 * 60 * 1000;
  const expiresAt = new Date(expiresAtMs).toISOString();

  const payload = JSON.stringify({
    invoiceId,
    shopifyOrderId,
    exp: expiresAtMs,
  });

  const payloadB64 = Buffer.from(payload).toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");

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

  const secret = getInvoiceSecret();
  if (!secret) {
    return { isValid: false, reason: "Invoice access is not configured." };
  }

  // Verify HMAC signature with timing-safe comparison
  const expectedSignature = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");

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

  const webhookSecret = secret || process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!webhookSecret) return false; // fail closed: no secret means no request can be verified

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
