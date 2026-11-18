import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { name, email, phone, subject, message } = data;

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

    // Development & server telemetry log
    console.log(
      `[Contact/Custom Lead Received] Name: ${leadName}, Email: ${email.trim()}, Phone: ${
        phone || "N/A"
      }, Subject: ${subject || "Custom Mirror Inquiry"}, Message:\n${leadMessage}`
    );

    return NextResponse.json({
      success: true,
      message: "Thank you for reaching out! Our design concierge will get back to you within 24 hours.",
    });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: "Failed to submit message. Please try again." }, { status: 500 });
  }
}
