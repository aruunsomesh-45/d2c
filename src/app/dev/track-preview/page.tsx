import { notFound } from "next/navigation";
import { TrackingMap } from "@/components/tracking/TrackingMap";

/** Development-only preview of the tracking map with SAMPLE checkpoints (not real shipments). Hidden in production. */
export default function TrackPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const sample = [
    { name: "Bengaluru_East (Karnataka)", lat: 12.9716, lon: 77.5946 },
    { name: "Chennai_Hub (Tamil Nadu)", lat: 13.0827, lon: 80.2707 },
    { name: "Hyderabad_Hub (Telangana)", lat: 17.385, lon: 78.4867 },
  ];
  return (
    <main className="min-h-screen bg-[#EDEBDD] px-4 py-16 text-[#1B1717] md:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] opacity-70">Sample data, not a real shipment</p>
        <TrackingMap points={sample} />
      </div>
    </main>
  );
}
