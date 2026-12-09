import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";
import { saveContactLead } from "@/lib/contact/lead";
import { ShopifyAdminError } from "@/lib/shopify/admin";
import { createWelcomeCoupon } from "@/lib/checkout/welcomeCoupon";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

const SAVE_FAILED = "We could not save your message just now. Please try again, or email us directly.";

/**
 * Saves a contact or custom-mirror lead to Shopify. Success is reported only after Shopify has saved the customer
 * and the enquiry. If Shopify is not configured or unavailable, the visitor is told the message was not saved.
 */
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
  const subject = typeof data.subject === "string" && data.subject.trim() ? data.subject.trim().slice(0, 150) : "Custom mirror inquiry";
  const message = typeof data.message === "string" && data.message.trim() ? data.message.trim().slice(0, 2000) : "";
  const source = typeof data.source === "string" && data.source.trim() ? data.source.trim().slice(0, 60) : "website-contact";

  try {
    // The welcome popup gets a real 10% code, shown on screen. The code is created first: if Shopify cannot create
    // it, the visitor is told so and nothing is saved, so they can try again.
    if (source === "lead-popup") {
      const couponCode = await createWelcomeCoupon();
      const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (sheetsUrl && source !== "lead-popup") {
      const sheetRes = await fetch(sheetsUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          name,
          email,
          subject,
          message,
          source,
        }),
      });
      if (!sheetRes.ok) {
        throw new Error(`Google Sheets webhook returned ${sheetRes.status}`);
      }
      return NextResponse.json({
        success: true,
        message: "Thank you for contacting us. We will respond shortly.",
      });
    }

    await saveContactLead({ name, email, subject, message, source });
      return NextResponse.json({
        success: true,
        couponCode,
        message: "Your 10% welcome voucher is ready.",
      });
    }
    const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (sheetsUrl && source !== "lead-popup") {
      const sheetRes = await fetch(sheetsUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          name,
          email,
          subject,
          message,
          source,
        }),
      });
      if (!sheetRes.ok) {
        throw new Error(`Google Sheets webhook returned ${sheetRes.status}`);
      }
      return NextResponse.json({
        success: true,
        message: "Thank you for contacting us. We will respond shortly.",
      });
    }

    await saveContactLead({ name, email, subject, message, source });
    return NextResponse.json({
      success: true,
      message: "Thank you for reaching out! Our design concierge will get back to you within 24 hours.",
    });
  } catch (error) {
    if (error instanceof ShopifyAdminError) {
      console.error("Contact lead not saved (Shopify):", error.message);
    } else {
      console.error("Contact lead not saved:", error instanceof Error ? error.message : error);
    }
    return NextResponse.json({ error: SAVE_FAILED }, { status: 503 });
  }
}
