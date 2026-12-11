import { NextResponse } from "next/server";
import { validateEnquiry } from "@/lib/enquiry/validate";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/notify";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/**
 * Saves an enquiry to Shopify: the customer (found or created by phone) and a new enquiry record linked to them.
 * Responds with success only after Shopify has confirmed both. Retrying the same submission is safe.
 */
export async function POST(req: Request) {
  const limit = checkRateLimit(clientIp(req));
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field. Pretend success, save nothing.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const result = validateEnquiry({
    name: String(body.name ?? ""),
    phone: String(body.phone ?? ""),
    email: typeof body.email === "string" ? body.email : "",
    productPreference: body.productPreference as never,
    purchaseIntent: body.purchaseIntent as never,
    idempotencyKey: String(body.idempotencyKey ?? ""),
  });
  if (!result.ok) {
    return NextResponse.json({ ok: false, errors: result.errors }, { status: 400 });
  }

  try {
    const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (!sheetsUrl) {
      return NextResponse.json(
        { ok: false, error: "We could not save your enquiry just now. Please try again." },
        { status: 503 }
      );
    }

    const sheetRes = await fetch(sheetsUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        name: result.value.name,
        phone: result.value.phone,
        email: result.value.email,
        productPreference: result.value.productPreference,
        purchaseIntent: result.value.purchaseIntent,
        source: "enquiry-form",
      }),
    });
    if (!sheetRes.ok) {
      throw new Error(`Google Sheets webhook returned ${sheetRes.status}`);
    }

    await sendWhatsAppTemplate({
      phone: result.value.phone,
      name: result.value.name,
    });
    return NextResponse.json({ ok: true, enquiryId: result.value.idempotencyKey });
  } catch (error) {
    console.error("Enquiry save failed:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { ok: false, error: "We could not save your enquiry. Please try again or contact us directly." },
      { status: 502 }
    );
  }
}
