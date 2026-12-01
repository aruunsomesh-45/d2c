import type { Metadata } from "next";
import { RazorpayCheckout } from "@/components/checkout/RazorpayCheckout";

export const metadata: Metadata = {
  title: "Checkout — JuztMirrors",
  description: "Pay for your JuztMirrors order securely with Razorpay.",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-[#EDEBDD] text-[#1B1717]">
      <RazorpayCheckout />
    </div>
  );
}
