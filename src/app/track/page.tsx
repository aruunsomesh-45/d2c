import { pageMetadata } from "@/lib/seo/pages";
import type { Metadata } from "next";
import { DEMO_AWB, demoMapPoint, demoShipment } from "@/lib/tracking/demo";
import { ShipmentTracker } from "./ShipmentTracker";

export const metadata: Metadata = pageMetadata("/track");

export default async function TrackPage({ searchParams }: {
  searchParams: Promise<{ awb?: string | string[] }>;
}) {
  const { awb } = await searchParams;
  const initialAwb = typeof awb === "string" && /^[a-z0-9]{8,30}$/i.test(awb) ? awb : "";
  const demo = process.env.NODE_ENV === "development" && initialAwb.toUpperCase() === DEMO_AWB
    ? { shipment: demoShipment(), point: demoMapPoint, checkedAt: new Date().toISOString() }
    : undefined;
  return (
    <main className="mx-auto min-h-[70vh] max-w-6xl px-4 pb-14 pt-24 sm:px-8 sm:pt-28">
      <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">Track your order</h1>
      <h2 className="mt-5 text-lg font-serif">Shipment status</h2>
      <ShipmentTracker initialAwb={initialAwb} initialDemo={demo} />
      <a className="underline" href="/contact">Get help with your shipment</a>
    </main>
  );
}
