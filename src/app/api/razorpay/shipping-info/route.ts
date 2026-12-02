import { NextResponse } from "next/server";
import { buildShippingInfo, type ShippingAddressRequest } from "@/lib/checkout/shippingInfo";

export const dynamic = "force-dynamic";

/** Public endpoint called by Razorpay Magic Checkout (Shipping Setup → API). Returns free delivery for Indian PIN codes. */
export async function POST(req: Request) {
  let body: { addresses?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!Array.isArray(body.addresses) || body.addresses.length === 0 || body.addresses.length > 10) {
    return NextResponse.json({ error: "addresses must be a list of 1 to 10 entries" }, { status: 400 });
  }
  const addresses = body.addresses.filter(
    (a): a is ShippingAddressRequest => !!a && typeof (a as ShippingAddressRequest).id === "string"
  );
  return NextResponse.json(buildShippingInfo(addresses));
}
