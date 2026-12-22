"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, Check, MapPin, Package, Truck } from "lucide-react";
import type { TrackingScan } from "@/lib/delhivery/track";
import type { Point } from "@/lib/geo/geocode";
import { buildMilestones, trackingEnded } from "@/lib/tracking/milestones";

interface Shipment {
  awb: string;
  company?: string;
  source?: string;
  demoOrder?: string;
  status: string;
  statusCode?: string;
  location: string;
  estimatedDelivery?: string;
  orderReceivedAt?: string;
  pickedUpAt?: string;
  statusDateTime: string;
  scans: TrackingScan[];
}

const refreshInterval = 30_000;
const panel = "rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9]";

function formatDate(value?: string, dateOnly = false): string {
  if (!value || !Number.isFinite(Date.parse(value))) return "";
  if (!dateOnly && /^\d{4}-\d{2}-\d{2}T[\d:.]+$/.test(value)) value += "+05:30";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium", ...(dateOnly ? {} : { timeStyle: "short" }), timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

function hubName(value: string) {
  return value.replace(/_[A-Z]{1,3}(?= +\()/, "").replaceAll("_", " · ");
}

function ScanMap({ location, date, demoPoint }: { location: string; date?: string; demoPoint?: Point }) {
  const [point, setPoint] = useState<Point | null | undefined>(demoPoint);
  useEffect(() => {
    if (!location || demoPoint) return;
    const request = new AbortController();
    async function locate() {
      try {
        const response = await fetch(`/api/track/map?places=${encodeURIComponent(location)}`, { signal: request.signal });
        const result = response.ok ? (await response.json() as { points: Point[] }).points[0] : null;
        if (!request.signal.aborted) setPoint(result && Number.isFinite(result.lat) && Number.isFinite(result.lon) ? result : null);
      } catch {
        if (!request.signal.aborted) setPoint(null);
      }
    }
    void locate();
    return () => request.abort();
  }, [location, demoPoint]);

  const mapUrl = point && `https://www.openstreetmap.org/export/embed.html?${new URLSearchParams({
    bbox: [point.lon - 0.085, point.lat - 0.05, point.lon + 0.085, point.lat + 0.05].join(","),
    layer: "mapnik", marker: [point.lat, point.lon].join(","),
  })}`;
  return (
    <section className={`${panel} overflow-hidden`} aria-labelledby="shipment-map">
      <div className="p-4 sm:px-5">
        <h2 id="shipment-map" className="flex items-center gap-2 font-serif text-2xl"><MapPin size={21} aria-hidden="true" /> Last scanned location</h2>
        <p className="mt-1 text-sm text-[#5D5552]">{[hubName(location), formatDate(date)].filter(Boolean).join(" · ") || "No location has been reported yet. The map will appear when a scan includes a location."}</p>
        {mapUrl && <p className="mt-1 text-xs text-[#5D5552]">Approximate scan area · location updates at each carrier scan.</p>}
      </div>
      {mapUrl ? (
        <iframe title="Map of the last shipment scan" src={mapUrl} referrerPolicy="no-referrer" className="block h-64 w-full border-t border-[#C9C4B5] lg:h-80" />
      ) : location && (
        <p className="border-t border-[#C9C4B5] px-5 py-5 text-sm text-[#5D5552]">
          {point === undefined ? "Locating the scan on the map…" : "A map pin is unavailable for this scan."}
        </p>
      )}
    </section>
  );
}

function ShipmentTimeline({ shipment, checkedAt, demoPoint }: { shipment: Shipment; checkedAt: string; demoPoint?: Point }) {
  const steps = buildMilestones(shipment);
  const delivered = steps.at(-1)?.current;
  const locationScan = shipment.scans.find(scan => scan.location.trim());
  const location = shipment.location || locationScan?.location || "";
  const scanDate = shipment.location ? shipment.statusDateTime || locationScan?.dateTime : locationScan?.dateTime;
  return (
    <div className="mt-5 space-y-4">
      <section className="flex flex-col gap-4 rounded-2xl bg-[#1B1717] p-4 text-[#EDEBDD] sm:p-5 md:flex-row md:items-center md:justify-between" aria-label="Shipment status">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 rounded-full bg-white/10 p-2.5"><Truck size={20} aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="break-words text-sm text-[#EDEBDD]/75">{[shipment.company, shipment.awb].filter(Boolean).join(" · ")}</p>
            <h2 aria-live="polite" className="font-serif text-2xl sm:text-3xl">{shipment.status || "Awaiting tracking updates"}</h2>
            {shipment.demoOrder && (
              <p className="mt-1 text-xs text-[#EDEBDD]/75">Demo order {shipment.demoOrder} · Simulated shipment</p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-end justify-between gap-x-5 gap-y-2 border-t border-white/15 pt-3 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div>
            <p className="flex items-center gap-2 text-sm text-[#EDEBDD]/75"><CalendarDays size={16} aria-hidden="true" /> {delivered ? "Delivered on" : "Estimated delivery"}</p>
            <p className="mt-1 text-sm font-medium">{(delivered ? formatDate(shipment.statusDateTime) : formatDate(shipment.estimatedDelivery, true)) || "Awaiting carrier confirmation"}</p>
          </div>
          <p className="text-xs text-[#EDEBDD]/75">{shipment.source} · Last checked {formatDate(checkedAt)}</p>
        </div>
      </section>

      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className={`${panel} min-w-0 p-5`} aria-labelledby="delivery-timeline">
          <h2 id="delivery-timeline" className="font-serif text-2xl">Delivery timeline</h2>
          {!shipment.demoOrder && !trackingEnded(shipment.status) && <p className="mt-1 text-xs text-[#5D5552]">Checks for new scans every 30 seconds while this tab is visible.</p>}
          <ol className="ml-3 mt-5 border-l border-[#C9C4B5]">
            {steps.map((step) => (
              <li key={step.label} aria-current={step.current ? "step" : undefined} className="relative pb-6 pl-6 last:pb-0">
                <span aria-hidden="true" className={`absolute -left-3 top-0 grid size-6 place-items-center rounded-full border ${step.reached ? "border-[#810100] bg-[#810100] text-white" : "border-[#C9C4B5] bg-[#F5F3E9]"}`}>
                  {step.current ? <span className="size-2 rounded-full bg-white" /> : step.reached ? <Check size={15} /> : null}
                </span>
                <p className={step.current ? "font-semibold text-[#810100]" : step.reached ? "font-medium" : "text-[#5D5552]"}>{step.label}</p>
                {step.inferredPacking && <p className="text-sm text-[#5D5552]">Packed by pickup · exact time unrecorded</p>}
                {step.date && <p className="text-sm text-[#5D5552]">{formatDate(step.date, /^\d{4}-\d{2}-\d{2}$/.test(step.date))}</p>}
                {step.location && <p className="text-sm text-[#5D5552]">{hubName(step.location)}</p>}
                {step.unrecorded && <p className="text-sm text-[#5D5552]">{step.label === "Order packed" ? "Packing update unavailable" : "No carrier scan for this step"}</p>}
              </li>
            ))}
          </ol>
        </section>

        <div className="min-w-0 space-y-4">
          <ScanMap key={location} location={location} date={scanDate} demoPoint={demoPoint} />
          <details className={`${panel} px-5 py-3.5`}>
            <summary className="cursor-pointer font-medium">Scan history ({shipment.scans.length})</summary>
            {shipment.scans.length === 0 ? <p className="mt-3 text-sm text-[#5D5552]">Carrier scans will appear here as your parcel moves.</p> : (
              <ol className="mt-3 divide-y divide-[#C9C4B5]">
                {shipment.scans.map((scan, index) => (
                  <li key={`${scan.dateTime}-${index}`} className="py-3">
                    <p className="font-medium">{scan.status}</p>
                    <p className="text-sm text-[#5D5552]">{[formatDate(scan.dateTime), hubName(scan.location)].filter(Boolean).join(" · ")}</p>
                  </li>
                ))}
              </ol>
            )}
          </details>
        </div>
      </div>
    </div>
  );
}

export function ShipmentTracker({ initialAwb, initialDemo }: {
  initialAwb: string;
  initialDemo?: { shipment: Shipment; point: Point; checkedAt: string };
}) {
  const [awb, setAwb] = useState(initialAwb);
  const [orderNumber, setOrderNumber] = useState("");
  const [lookup, setLookup] = useState<{ awb: string; orderNumber: string } | null>(null);
  const [shipment, setShipment] = useState<Shipment | null>(initialDemo?.shipment ?? null);
  const [checkedAt, setCheckedAt] = useState(initialDemo?.checkedAt ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!lookup) return;
    const activeOrder = lookup.orderNumber;
    const request = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function refresh(activeAwb: string) {
      let retry = true;
      let delay = refreshInterval;
      try {
        if (document.visibilityState === "hidden") return;
        const demo = process.env.NODE_ENV === "development" && /^JMDEMO104[23]$/i.test(activeAwb);
        const response = await fetch(demo ? "/api/track?awb=" + activeAwb : "/api/track/order", {
          cache: "no-store", signal: request.signal,
          ...(!demo && { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderNumber: activeOrder, awb: activeAwb }) }),
        });
        const result = await response.json() as Shipment & { error?: string };
        if (request.signal.aborted) return;
        if (!response.ok) {
          if (response.status === 404) setShipment(null);
          setError(result.error || "Tracking is temporarily unavailable.");
          retry = response.status === 429 || response.status >= 500;
          delay = Math.max(delay, (Number(response.headers.get("Retry-After")) || 0) * 1000);
          return;
        }
        setShipment(result);
        setCheckedAt(new Date().toISOString());
        setError("");
        retry = !result.demoOrder && !trackingEnded(result.statusCode ?? "") && !trackingEnded(result.status);
      } catch {
        if (!request.signal.aborted) setError("Tracking is temporarily unavailable.");
      } finally {
        if (!request.signal.aborted) {
          setBusy(false);
          if (retry) timer = setTimeout(() => void refresh(activeAwb), delay);
        }
      }
    }

    void refresh(lookup.awb);
    return () => {
      request.abort();
      clearTimeout(timer);
    };
  }, [lookup]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = awb.trim();
    if (number !== lookup?.awb || orderNumber.trim() !== lookup.orderNumber) setShipment(null);
    setBusy(true);
    setError("");
    setLookup({ awb: number, orderNumber: orderNumber.trim() });
  }

  return (
    <>
      <form onSubmit={submit} aria-busy={busy} className={`${panel} mt-4 w-full max-w-3xl p-3 sm:p-4`}>
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-32 flex-1 text-sm font-medium">Order number
            <input className="mt-1 block h-10 w-full rounded-lg border border-[#C9C4B5] bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-[#810100]"
              required placeholder="#1001" maxLength={11} pattern="#?[0-9]{3,10}" autoComplete="off" value={orderNumber}
              onChange={event => setOrderNumber(event.target.value.trim())} />
          </label>
          <label className="min-w-36 flex-1 text-sm font-medium">Tracking number (AWB)
            <input className="mt-1 block h-10 w-full rounded-lg border border-[#C9C4B5] bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-[#810100]"
              required minLength={8} maxLength={20} pattern="[A-Za-z0-9]{8,20}" autoCapitalize="characters" spellCheck={false}
              value={awb} onChange={(event) => setAwb(event.target.value.trim())} />
          </label>
          <button type="submit" disabled={busy} className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#810100] px-3 text-sm font-semibold text-white hover:bg-[#630000] disabled:opacity-60">
            <Package size={16} aria-hidden="true" /> {busy ? "Checking shipment…" : shipment && awb === lookup?.awb && orderNumber === lookup.orderNumber ? "Refresh tracking" : "Track shipment"}
          </button>
        </div>
        {(error || shipment?.source === "Shopify") && <a className="underline text-sm" href="https://www.delhivery.com/tracking" rel="noreferrer" target="_blank">Track directly with Delhivery</a>}
        {error && <p role="alert" className="mt-3 text-sm text-[#810100]">{shipment ? `Showing the last successful update. ${error}` : error}</p>}
      </form>
      {shipment && <ShipmentTimeline shipment={shipment} checkedAt={checkedAt} demoPoint={shipment.demoOrder ? initialDemo?.point : undefined} />}
    </>
  );
}
