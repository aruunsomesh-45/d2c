"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  name: string;
  lat: number;
  lon: number;
}

/**
 * Shows the parcel's route on an OpenStreetMap map: one dot per checkpoint, joined in the order the parcel travelled.
 * Leaflet loads only in the browser. Points come from the server, already looked up.
 */
export function TrackingMap({ points }: { points: MapPoint[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: { remove: () => void } | null = null;
    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !ref.current) return;
      const m = L.map(ref.current, { scrollWheelZoom: false, attributionControl: true });
      map = m;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "© OpenStreetMap contributors",
      }).addTo(m);

      // With no checkpoints yet, show India so the map is visible before the parcel is scanned.
      if (points.length === 0) {
        m.setView([22.6, 79.0], 4);
        return;
      }
      const latlngs = points.map((p) => [p.lat, p.lon] as [number, number]);
      if (latlngs.length > 1) {
        L.polyline(latlngs, { color: "#810100", weight: 3, opacity: 0.8, dashArray: "6 6" }).addTo(m);
      }
      points.forEach((p, i) => {
        const last = i === points.length - 1;
        L.circleMarker([p.lat, p.lon], {
          radius: last ? 8 : 5,
          color: "#810100",
          fillColor: last ? "#810100" : "#EDEBDD",
          fillOpacity: 1,
          weight: 2,
        })
          .bindTooltip(p.name)
          .addTo(m);
      });
      if (latlngs.length === 1) m.setView(latlngs[0], 12);
      else m.fitBounds(L.latLngBounds(latlngs), { padding: [32, 32] });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [points]);

  return (
    <div className="overflow-hidden rounded-md border border-[#C9C4B5]">
      <div ref={ref} className="h-72 w-full bg-[#F5F3E9] sm:h-96" role="img" aria-label="Map of checkpoints on the delivery route" />
      {points.length === 0 && (
        <p className="bg-[#F5F3E9] px-4 py-3 text-center text-xs opacity-80">Checkpoints appear here once your parcel is scanned.</p>
      )}
    </div>
  );
}
