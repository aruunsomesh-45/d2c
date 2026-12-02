"use client";

import { useState } from "react";
import { TrackingMap, type MapPoint } from "./TrackingMap";

interface Scan {
  dateTime: string;
  location: string;
  status: string;
  instructions: string;
}

interface TrackResponse {
  found?: boolean;
  awb?: string;
  status?: string;
  statusDateTime?: string;
  location?: string;
  scans?: Scan[];
  error?: string;
}

function formatWhen(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

/** Enter a Delhivery AWB number to see where the parcel is. Results come from the server, never from the browser. */
export function TrackingForm() {
  const [awb, setAwb] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResponse | null>(null);
  const [points, setPoints] = useState<MapPoint[]>([]);

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = awb.trim();
    if (!value) return;
    setLoading(true);
    setResult(null);
    setPoints([]);
    try {
      const res = await fetch(`/api/track?awb=${encodeURIComponent(value)}`);
      const data = (await res.json().catch(() => ({}))) as TrackResponse;
      setResult(res.ok ? data : { ...data, found: false, error: data.error || "Tracking is unavailable right now." });
      if (res.ok && data.found && data.scans?.length) {
        // Map the checkpoints oldest first, so the route is drawn in the order the parcel travelled.
        const places = [...new Set([...data.scans].reverse().map((s) => s.location).filter(Boolean))];
        if (places.length) {
          const mapRes = await fetch(`/api/track/map?places=${encodeURIComponent(places.join("|"))}`);
          const mapData = (await mapRes.json().catch(() => ({}))) as { points?: MapPoint[] };
          setPoints(mapRes.ok && mapData.points ? mapData.points : []);
        }
      }
    } catch {
      setResult({ found: false, error: "Connection problem. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-10">
      <form onSubmit={track} className="flex flex-col gap-3 sm:flex-row" noValidate>
        <label className="flex-1">
          <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Tracking (AWB) number</span>
          <input
            value={awb}
            onChange={(e) => setAwb(e.target.value)}
            autoComplete="off"
            placeholder="e.g. 1234567890"
            className="w-full rounded-md border border-[#C9C4B5] bg-[#F8F8FB] px-4 py-3 font-sans text-base text-[#1B1717] outline-none focus:border-[#810100]"
          />
        </label>
        <button
          type="submit"
          disabled={loading || !awb.trim()}
          className="rounded-md bg-[#810100] px-8 py-3 font-sans text-sm font-semibold uppercase tracking-[0.15em] text-[#EDEBDD] transition-colors hover:bg-[#630000] disabled:opacity-60 sm:self-end"
        >
          {loading ? "Checking…" : "Track"}
        </button>
      </form>

      {result?.error && (
        <p role="alert" className="text-sm text-[#810100]">
          {result.error}
        </p>
      )}

      {result?.found && (
        <section aria-live="polite" className="rounded-md border border-[#C9C4B5] bg-[#F5F3E9] p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.15em] opacity-70">AWB {result.awb}</p>
          <h2 className="mt-2 font-serif text-3xl">{result.status || "In progress"}</h2>
          {(result.location || result.statusDateTime) && (
            <p className="mt-2 text-sm opacity-80">
              {result.location && <span>{result.location}</span>}
              {result.location && result.statusDateTime && <span> · </span>}
              {result.statusDateTime && <span>{formatWhen(result.statusDateTime)}</span>}
            </p>
          )}

          {points.length > 0 && (
            <div className="mt-8">
              <TrackingMap points={points} />
            </div>
          )}

          {result.scans && result.scans.length > 0 && (
            <ol className="mt-8 space-y-6 border-l border-[#C9C4B5] pl-6">
              {result.scans.map((s, i) => (
                <li key={`${s.dateTime}-${i}`} className="relative">
                  <span className={`absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full ${i === 0 ? "bg-[#810100]" : "bg-[#C9C4B5]"}`} />
                  <p className="font-medium">{s.status}</p>
                  <p className="text-sm opacity-80">
                    {[s.location, s.dateTime && formatWhen(s.dateTime)].filter(Boolean).join(" · ")}
                  </p>
                  {s.instructions && <p className="mt-1 text-sm opacity-70">{s.instructions}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
