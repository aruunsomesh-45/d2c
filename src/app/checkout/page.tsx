import { pageMetadata } from "@/lib/seo/pages";
import type { Metadata } from "next";
import { RazorpayCheckout } from "@/components/checkout/RazorpayCheckout";

export const metadata: Metadata = pageMetadata("/checkout");

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-[#EDEBDD] text-[#1B1717]">
      <RazorpayCheckout />
    </div>
  );
}
