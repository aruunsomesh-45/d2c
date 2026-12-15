import { deliverLead } from "@/lib/contact/delivery";
import { upsertLeadCustomer, createEnquiryRecord } from "@/lib/enquiry/shopifyLead";
import { NextResponse } from "next/server";
import { validateEnquiry } from "@/lib/enquiry/validate";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/notify";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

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

    const submitted = new Date();
    const lead = result.value;
    const delivery = await deliverLead({
      timestamp: submitted.toISOString(),
      name: lead.name, phone: lead.phone, email: lead.email,
      productPreference: lead.productPreference, purchaseIntent: lead.purchaseIntent,
      source: "enquiry-form",
    }, async () => {
      const customerId = await upsertLeadCustomer(lead);
      return createEnquiryRecord(lead, customerId, submitted);
    });
    if (!delivery.sheets && !delivery.shopify) {
      return NextResponse.json(
        { ok: false, error: "We could not save your enquiry. Please try again." },
        { status: process.env.GOOGLE_SHEETS_WEBHOOK_URL ? 502 : 503 }
      );
    }

    await Promise.resolve(sendWhatsAppTemplate({
      phone: result.value.phone,
      name: result.value.name,
    })).catch(() => console.error("Lead notification failed"));
    return NextResponse.json({ ok: true, enquiryId: result.value.idempotencyKey });
  } catch (error) {
    console.error("Enquiry save failed:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { ok: false, error: "We could not save your enquiry. Please try again or contact us directly." },
      { status: 502 }
    );
  }
}
