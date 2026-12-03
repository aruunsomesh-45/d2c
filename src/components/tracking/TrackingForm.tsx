"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TrackingMap, type MapPoint } from "./TrackingMap";
import { orderFromSearch } from "@/lib/tracking/prefill";

interface Scan {
  dateTime: string;
  location: string;
  status: string;
  instructions: string;
}

interface TrackResponse {
  found?: boolean;
  shipped?: boolean;
  trackingFound?: boolean;
  orderName?: string;
  message?: string;
  awb?: string;
  company?: string;
  otherAwbs?: string[];
  status?: string;
  statusDateTime?: string;
  location?: string;
  scans?: Scan[];
  updatedAt?: string;
  error?: string;
}

type Mode = "awb" | "order";

/** How often an open order page refreshes while the parcel is still on its way. */
const REFRESH_MS = 60_000;

function formatWhen(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

const isDelivered = (status?: string) => /deliver/i.test(status ?? "") && !/not deliver|undeliver/i.test(status ?? "");

const inputClass =
  "w-full rounded-md border border-[#C9C4B5] bg-[#F8F8FB] px-4 py-3 font-sans text-base text-[#1B1717] outline-none focus:border-[#810100]";

/**
 * Tracks a parcel in two ways: by tracking (AWB) number, or by order number and the email used at checkout.
 * Order tracking refreshes itself until the parcel is delivered. Results come from the server, never the browser.
 */
export function TrackingForm() {
  const [mode, setMode] = useState<Mode>("order");
  const [awb, setAwb] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResponse | null>(null);
  const [points, setPoints] = useState<MapPoint[]>([]);
  // The last successful request, so the page can refresh it. The email is kept in memory only.
  const lastRequest = useRef<{ mode: Mode; awb?: string; orderNumber?: string; email?: string } | null>(null);

  const loadMap = useCallback(async (scans: Scan[] | undefined) => {
    if (!scans?.length) {
      setPoints([]);
      return;
    }
    // Map the checkpoints oldest first, so the route is drawn in the order the parcel travelled.
    const places = [...new Set([...scans].reverse().map((s) => s.location).filter(Boolean))];
    if (!places.length) return setPoints([]);
    const mapRes = await fetch(`/api/track/map?places=${encodeURIComponent(places.join("|"))}`);
    const mapData = (await mapRes.json().catch(() => ({}))) as { points?: MapPoint[] };
    setPoints(mapRes.ok && mapData.points ? mapData.points : []);
  }, []);

  const runLookup = useCallback(
    async (req: NonNullable<typeof lastRequest.current>, quiet: boolean) => {
      if (!quiet) {
        setLoading(true);
        setResult(null);
        setPoints([]);
      }
      try {
        const res =
          req.mode === "awb"
            ? await fetch(`/api/track?awb=${encodeURIComponent(req.awb ?? "")}`)
            : await fetch("/api/track/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderNumber: req.orderNumber, email: req.email }),
              });
        const data = (await res.json().catch(() => ({}))) as TrackResponse;
        if (!res.ok) {
          setResult({ found: false, error: data.error || "Tracking is unavailable right now." });
          return;
        }
        lastRequest.current = req;
        setResult({ ...data, updatedAt: data.updatedAt ?? new Date().toISOString() });
        await loadMap(data.scans);
      } catch {
        if (!quiet) setResult({ found: false, error: "Connection problem. Please try again." });
      } finally {
        if (!quiet) setLoading(false);
      }
    },
    [loadMap]
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "awb") {
      const value = awb.trim();
      if (!value) return;
      await runLookup({ mode: "awb", awb: value }, false);
    } else {
      if (!orderNumber.trim() || !email.trim()) return;
      await runLookup({ mode: "order", orderNumber: orderNumber.trim(), email: email.trim() }, false);
    }
  };

  // After checkout, the link carries the order number (/track?order=1042). Fill it in; the customer adds the email.
  useEffect(() => {
    const prefilled = orderFromSearch(window.location.search);
    if (prefilled) {
      setMode("order");
      setOrderNumber(prefilled);
    }
  }, []);

  // Refresh an order every minute while the parcel is still moving. Stops at delivery or when the page closes.
  const shouldRefresh = mode === "order" && !!result?.shipped && !!result?.trackingFound && !isDelivered(result?.status);
  useEffect(() => {
    if (!shouldRefresh) return;
    const timer = window.setInterval(() => {
      const req = lastRequest.current;
      if (req) void runLookup(req, true);
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [shouldRefresh, runLookup]);

  const refreshNow = () => {
    if (lastRequest.current) void runLookup(lastRequest.current, true);
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-10">
      <div role="tablist" aria-label="How to find your parcel" className="flex gap-2 text-xs uppercase tracking-[0.15em]">
        {(["order", "awb"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setResult(null);
              setPoints([]);
            }}
            className={`rounded-md border px-4 py-2 transition-colors ${
              mode === m ? "border-[#810100] bg-[#810100] text-[#EDEBDD]" : "border-[#C9C4B5] text-[#1B1717] hover:border-[#810100]"
            }`}
          >
            {m === "order" ? "Order number" : "Tracking number"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
        {mode === "order" ? (
          <>
            <label>
              <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Order number</span>
              <input
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                autoComplete="off"
                placeholder="e.g. #1042"
                className={inputClass}
              />
            </label>
            <label>
              <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Email used at checkout</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>
          </>
        ) : (
          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Tracking (AWB) number</span>
            <input
              value={awb}
              onChange={(e) => setAwb(e.target.value)}
              autoComplete="off"
              placeholder="e.g. 1234567890"
              className={inputClass}
            />
          </label>
        )}
        <button
          type="submit"
          disabled={loading}
          className="self-end rounded-md bg-[#810100] px-8 py-3 font-sans text-sm font-semibold uppercase tracking-[0.15em] text-[#EDEBDD] transition-colors hover:bg-[#630000] disabled:opacity-60"
        >
          {loading ? "Checking…" : "Track"}
        </button>
      </form>

      <TrackingMap points={points} />

      {result?.error && (
        <p role="alert" className="text-sm text-[#810100]">
          {result.error}
        </p>
      )}

      {result?.found && result.shipped === false && (
        <section aria-live="polite" className="rounded-md border border-[#C9C4B5] bg-[#F5F3E9] p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.15em] opacity-70">Order {result.orderName}</p>
          <h2 className="mt-2 font-serif text-3xl">Being prepared</h2>
          <p className="mt-3 opacity-80">{result.message}</p>
        </section>
      )}

      {result?.found && (result.shipped || mode === "awb") && (
        <section aria-live="polite" className="rounded-md border border-[#C9C4B5] bg-[#F5F3E9] p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs uppercase tracking-[0.15em] opacity-70">
              {result.orderName ? `Order ${result.orderName} · ` : ""}AWB {result.awb}
              {result.company ? ` · ${result.company}` : ""}
            </p>
            {result.updatedAt && (
              <p className="text-xs opacity-70">
                Updated {formatWhen(result.updatedAt)}{" "}
                <button type="button" onClick={refreshNow} className="ml-1 underline hover:text-[#810100]">
                  Refresh
                </button>
              </p>
            )}
          </div>

          {result.trackingFound === false ? (
            <>
              <h2 className="mt-2 font-serif text-3xl">Tracking not yet available</h2>
              <p className="mt-3 opacity-80">Your parcel has a tracking number, but the courier has no scans yet. Check again later.</p>
            </>
          ) : (
            <>
              <h2 className="mt-2 font-serif text-3xl">{result.status || "In progress"}</h2>
              {(result.location || result.statusDateTime) && (
                <p className="mt-2 text-sm opacity-80">
                  {result.location && <span>{result.location}</span>}
                  {result.location && result.statusDateTime && <span> · </span>}
                  {result.statusDateTime && <span>{formatWhen(result.statusDateTime)}</span>}
                </p>
              )}
            </>
          )}

          {result.otherAwbs && result.otherAwbs.length > 0 && (
            <p className="mt-4 text-sm opacity-80">This order has more parcels: {result.otherAwbs.join(", ")}</p>
          )}

          {result.scans && result.scans.length > 0 && (
            <ol className="mt-8 space-y-6 border-l border-[#C9C4B5] pl-6">
              {result.scans.map((s, i) => (
                <li key={`${s.dateTime}-${i}`} className="relative">
                  <span className={`absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full ${i === 0 ? "bg-[#810100]" : "bg-[#C9C4B5]"}`} />
                  <p className="font-medium">{s.status}</p>
                  <p className="text-sm opacity-80">{[s.location, s.dateTime && formatWhen(s.dateTime)].filter(Boolean).join(" · ")}</p>
                  {s.instructions && <p className="mt-1 text-sm opacity-70">{s.instructions}</p>}
                </li>
              ))}
            </ol>
          )}

          {shouldRefresh && <p className="mt-6 text-xs opacity-60">This page refreshes every minute until your parcel is delivered.</p>}
        </section>
      )}

    </div>
  );
}
