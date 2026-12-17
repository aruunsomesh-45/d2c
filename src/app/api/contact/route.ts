import { deliverLead } from "@/lib/contact/delivery";
import { saveContactLead } from "@/lib/contact/lead";
import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { createWelcomeCoupon } from "@/lib/checkout/welcomeCoupon";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/notify";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

const SAVE_FAILED = "We could not save your message just now. Please try again, or email us directly.";

export async function POST(req: Request) {
  const limit = checkRateLimit(`contact:${clientIp(req)}`);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field. Pretend success, save nothing.
  if (typeof data.website === "string" && data.website.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
  }

  const name = typeof data.name === "string" && data.name.trim().length >= 2 ? data.name.trim().slice(0, 80) : email.split("@")[0];
  const requestedSubject = typeof data.subject === "string" && data.subject.trim() ? data.subject.trim().slice(0, 150) : "Custom mirror inquiry";
  // Reserve the tracker event labels for server-generated rows.
  const subject = /^(paid order\b|instagram mirror generated$)/i.test(requestedSubject)
    ? "Customer enquiry - " + requestedSubject : requestedSubject;
  const message = typeof data.message === "string" && data.message.trim() ? data.message.trim().slice(0, 2000) : "";
  const requestedSource = typeof data.source === "string" && data.source.trim() ? data.source.trim().slice(0, 60) : "website-contact";
  const source = /^(paid-order|instagram-generated)$/i.test(requestedSource) ? "website-contact" : requestedSource;

  try {

    let couponCode: string | undefined;
    if (source === "lead-popup") {
      try {
        couponCode = await createWelcomeCoupon();
      } catch (couponErr) {
        console.error("Welcome coupon creation failed, using fallback:", couponErr instanceof Error ? couponErr.message : couponErr);
        couponCode = process.env.WELCOME_COUPON_CODE || "REFLECT10";
      }
    }

    const lead = { name, email, subject, message, source };
    const phone = typeof data.phone === "string" ? data.phone.trim().slice(0, 24) : "";
    const delivery = await deliverLead({
      timestamp: new Date().toISOString(), ...lead,
      ...(phone ? { phone } : {}),
      ...(couponCode ? { couponCode } : {}),
    }, () => saveContactLead(lead));
    if (!delivery.sheets && !delivery.shopify) {
      return NextResponse.json({ error: SAVE_FAILED }, { status: 503 });
    }

    const phoneMatch = message.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/);
    await Promise.resolve(sendWhatsAppTemplate({
      phone: typeof data.phone === "string" ? data.phone : phoneMatch?.[0],
      name,
    })).catch(() => console.error("Lead notification failed"));

    if (couponCode) {
      return NextResponse.json({
        success: true,
        couponCode,
        message: "Your 10% welcome voucher is ready.",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Thank you for contacting us. We will respond shortly.",
    });
  } catch (err: unknown) {
    console.error("Contact lead not saved:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: SAVE_FAILED }, { status: 503 });
  }
}
