import type { Metadata } from "next";
import { TrackingForm } from "@/components/tracking/TrackingForm";

export const metadata: Metadata = {
  title: "Track your order — JuztMirrors",
  description: "Enter your Delhivery tracking (AWB) number to see where your JuztMirrors order is.",
};

export default function TrackPage() {
  return (
    <main className="min-h-screen bg-[#EDEBDD] px-4 py-16 text-[#1B1717] md:px-8 lg:py-24">
      <header className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.2em] opacity-70">Delivery</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">Track your order</h1>
        <p className="mt-4 opacity-80">
          Enter the tracking number from your delivery confirmation. Your parcel is shipped with Delhivery.
        </p>
      </header>
      <TrackingForm />
    </main>
  );
}
