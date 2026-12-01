import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  const limit = checkRateLimit(`contact:${clientIp(req)}`);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const data = await req.json();
    const { name, email, phone, subject, message, website } = data;

    // Honeypot: bots fill the hidden field. Pretend success, do nothing.
    if (typeof website === "string" && website.trim() !== "") {
      return NextResponse.json({ success: true });
    }

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    const leadName =
      name && typeof name === "string" && name.trim().length >= 2
        ? name.trim()
        : email.split("@")[0] || "Valued Client";

    const leadMessage =
      message && typeof message === "string" && message.trim().length > 0
        ? message.trim()
        : `Custom mirror inquiry from ${email}`;

    // Log that a lead arrived, without personal details (names, emails and phone numbers stay out of logs).
    console.log(`[Contact] Lead received. Subject: ${subject || "Custom Mirror Inquiry"}. Message length: ${leadMessage.length}`);

    return NextResponse.json({
      success: true,
      message: "Thank you for reaching out! Our design concierge will get back to you within 24 hours.",
    });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: "Failed to submit message. Please try again." }, { status: 500 });
  }
}
