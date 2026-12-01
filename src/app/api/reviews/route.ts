import { NextRequest, NextResponse } from "next/server";
import { submitPendingReview } from "@/lib/testimonials/testimonialService";
import { ReviewSubmissionPayload } from "@/types/testimonial";
import { checkRateLimit } from "@/lib/enquiry/rateLimit";

export async function POST(req: NextRequest) {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const limit = checkRateLimit(`review:${ip}`);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = (await req.json()) as ReviewSubmissionPayload;

    if (!body.reviewTitle?.trim() || !body.reviewContent?.trim() || !body.productHandle?.trim()) {
      return NextResponse.json(
        { error: "Review title, story content, and product reference are required." },
        { status: 400 }
      );
    }

    const result = await submitPendingReview(body);

    return NextResponse.json({
      success: true,
      message: "Your story has been received and submitted for moderation. Thank you for making your space yours!",
      id: result.id,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to submit review.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
