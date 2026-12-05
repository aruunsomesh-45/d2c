import { NextResponse } from "next/server";
import { listPublicOffers } from "@/lib/checkout/publicOffers";

export const dynamic = "force-dynamic";

/** Public offers for the checkout page. Only codes marked public in Shopify are listed. */
export async function GET() {
  try {
    const offers = await listPublicOffers();
    return NextResponse.json({ offers });
  } catch (error) {
    console.error("Offers not loaded:", error instanceof Error ? error.message : error);
    // Checkout still works without the list: customers can type a code.
    return NextResponse.json({ offers: [] }, { status: 200 });
  }
}
