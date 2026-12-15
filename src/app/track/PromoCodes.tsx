"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { PublicOffer } from "@/lib/checkout/publicOffers";

export function PromoCodes() {
  const [offers, setOffers] = useState<PublicOffer[] | null>(null);
  const [copied, setCopied] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const request = new AbortController();
    fetch("/api/offers", { signal: request.signal, cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!request.signal.aborted) setOffers(Array.isArray(data.offers) ? data.offers : []);
      })
      .catch(() => { if (!request.signal.aborted) setOffers([]); });
    return () => request.abort();
  }, []);

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setMessage(`Copied ${code}.`);
    } catch {
      setCopied("");
      setMessage(`Select and copy ${code} to use it at checkout.`);
    }
  }

  return (
    <section aria-labelledby="tracking-promo-heading" className="mt-6 rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-5">
      <h2 id="tracking-promo-heading" className="font-serif text-2xl">Promo codes</h2>
      {offers === null ? <p className="mt-2 text-sm text-[#5D5552]">Checking for offers…</p>
        : offers.length === 0 ? <p className="mt-2 text-sm text-[#5D5552]">No public promo codes to show right now.</p>
        : <>
          <p className="mt-1 text-sm text-[#5D5552]">Use one promo code per order at checkout.</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map(({ code, label }) => (
              <li key={code} className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-[#C9C4B5] bg-white p-3">
                <div className="min-w-0">
                  <p className="break-words font-mono text-sm font-semibold">{code}</p>
                  <p className="mt-0.5 text-sm text-[#5D5552]">{label}</p>
                </div>
                <button type="button" onClick={() => void copy(code)} aria-label={`Copy promo code ${code}`}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-[#810100] hover:bg-[#810100]/5 focus-visible:outline-2 focus-visible:outline-[#810100]">
                  {copied === code ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  {copied === code ? "Copied" : "Copy"}
                </button>
              </li>
            ))}
          </ul>
        </>}
      <p role="status" className={message ? "mt-3 text-sm text-[#5D5552]" : "sr-only"}>{message}</p>
    </section>
  );
}
