import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { name, email, phone, subject, message } = data;

    // Server-side validation
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json({ error: "Please provide a valid name (at least 2 characters)." }, { status: 400 });
    }

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    if (!message || typeof message !== "string" || message.trim().length < 10) {
      return NextResponse.json({ error: "Message must be at least 10 characters long." }, { status: 400 });
    }

    // In a production environment with SENDGRID / RESEND / POSTMARK:
    // await sendEmail({ to: process.env.CONTACT_NOTIFICATION_EMAIL, subject, body: message })

    console.log(`[Contact Form Received] Name: ${name}, Email: ${email}, Phone: ${phone || "N/A"}, Subject: ${subject || "General Inquiry"}, Message: ${message}`);

    return NextResponse.json({
      success: true,
      message: "Thank you for reaching out! Our design concierge will get back to you within 24 hours.",
    });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: "Failed to submit message. Please try again." }, { status: 500 });
  }
}
