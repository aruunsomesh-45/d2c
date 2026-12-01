"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, ChevronDown, Check } from "lucide-react";
import { COUNTRY_CODES, PRODUCT_PREFERENCES, PURCHASE_INTENTS, type ProductPreference, type PurchaseIntent } from "@/lib/enquiry/options";
import { validateEnquiry, normalizePhone, type EnquiryInput } from "@/lib/enquiry/validate";
import "./enquiry.css";

type Errors = Partial<Record<keyof EnquiryInput, string>>;
type Status = "idle" | "submitting" | "success" | "error";

/* ---------- Custom dropdown ---------- */

function Dropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | "";
  onChange: (v: T) => void;
  error?: string;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <span className="block text-xs uppercase tracking-[0.18em] opacity-70 mb-2">{label}</span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between border-b py-3 text-left font-serif text-xl transition-colors hover:border-[#810100] ${
          error ? "border-[#810100]" : "border-[#1B1717]/40"
        }`}
      >
        <span className={selected ? "" : "opacity-50"}>{selected?.label ?? placeholder}</span>
        <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        role="listbox"
        className={`absolute z-20 mt-2 w-full origin-top overflow-hidden rounded-md border border-[#1B1717]/15 bg-[#F8F8FB] shadow-lg transition-all duration-300 ${
          open ? "scale-y-100 opacity-100" : "pointer-events-none scale-y-95 opacity-0"
        }`}
      >
        {options.map((o) => (
          <li key={o.value} role="option" aria-selected={o.value === value}>
            <button
              type="button"
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#EDEBDD]"
            >
              <span>{o.label}</span>
              {o.value === value && <Check className="h-4 w-4 text-[#810100]" />}
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="mt-2 text-sm text-[#810100]">{error}</p>}
    </div>
  );
}

/* ---------- Form ---------- */

export function ImmersiveEnquiryForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [email, setEmail] = useState("");
  const [productPreference, setProductPreference] = useState<ProductPreference | "">("");
  const [purchaseIntent, setPurchaseIntent] = useState<PurchaseIntent | "">("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  // One key per form session. A retry sends the same key, so the server updates the same enquiry instead of duplicating it.
  const keyRef = useRef<string>("");
  if (!keyRef.current) keyRef.current = crypto.randomUUID();

  // Lock page scroll while the overlay is open, and close on Escape.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    const phone = normalizePhone(`${countryCode}${phoneDigits}`);
    const result = validateEnquiry({
      name,
      phone,
      email,
      productPreference: productPreference as ProductPreference,
      purchaseIntent: purchaseIntent as PurchaseIntent,
      idempotencyKey: keyRef.current,
      website,
    });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setStatus("submitting");

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: result.value.name,
          phone: result.value.phone,
          email: result.value.email ?? "",
          productPreference: result.value.productPreference,
          purchaseIntent: result.value.purchaseIntent,
          idempotencyKey: result.value.idempotencyKey,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus("success");
        return;
      }
      setStatus("error");
      setServerError(data.error || "We could not save your enquiry. Please try again.");
    } catch {
      setStatus("error");
      setServerError("Connection problem. Your enquiry has not been sent. Please try again.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enquiry form"
      className="fixed inset-0 z-[1100] overflow-y-auto bg-[#F8F8FB] text-[#1B1717] animate-[enquiry-in_0.5s_cubic-bezier(.76,0,.24,1)]"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close enquiry form"
        className="fixed right-5 top-5 z-10 rounded-full border border-[#1B1717]/20 p-3 transition-all hover:rotate-90 hover:border-[#810100] hover:text-[#810100]"
      >
        <X className="h-5 w-5" />
      </button>

      {status === "success" ? (
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-[#810100] text-[#EDEBDD] animate-[enquiry-pop_0.6s_cubic-bezier(.2,1.4,.4,1)]">
            <Check className="h-9 w-9" />
          </div>
          <h2 className="font-serif text-4xl md:text-6xl animate-[enquiry-rise_0.7s_0.15s_both]">Thank you for reaching out.</h2>
          <p className="mt-5 max-w-md text-lg opacity-80 animate-[enquiry-rise_0.7s_0.3s_both]">
            Our team will be in touch with you shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-12 px-6 py-24 md:px-10">
          <header>
            <p className="text-xs uppercase tracking-[0.2em] opacity-70">Just Mirrors</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight md:text-6xl">Tell us what you have in mind.</h2>
          </header>

          {/* Honeypot: hidden from people, filled in by bots */}
          <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <label className="block">
              <span className="block text-xs uppercase tracking-[0.18em] opacity-70 mb-2">Your name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                className={`w-full border-b bg-transparent py-3 font-serif text-xl outline-none transition-colors focus:border-[#810100] ${
                  errors.name ? "border-[#810100]" : "border-[#1B1717]/40"
                }`}
              />
              {errors.name && <p className="mt-2 text-sm text-[#810100]">{errors.name}</p>}
            </label>

            <div>
              <span className="block text-xs uppercase tracking-[0.18em] opacity-70 mb-2">Phone number</span>
              <div className="flex gap-3">
                <select
                  aria-label="Country code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="border-b border-[#1B1717]/40 bg-transparent py-3 font-serif text-xl outline-none focus:border-[#810100]"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={phoneDigits}
                  onChange={(e) => setPhoneDigits(e.target.value)}
                  placeholder="98765 43210"
                  className={`min-w-0 flex-1 border-b bg-transparent py-3 font-serif text-xl outline-none transition-colors focus:border-[#810100] ${
                    errors.phone ? "border-[#810100]" : "border-[#1B1717]/40"
                  }`}
                />
              </div>
              {errors.phone && <p className="mt-2 text-sm text-[#810100]">{errors.phone}</p>}
            </div>

            <label className="block md:col-span-2">
              <span className="block text-xs uppercase tracking-[0.18em] opacity-70 mb-2">
                Email <span className="normal-case tracking-normal opacity-60">(optional)</span>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className={`w-full border-b bg-transparent py-3 font-serif text-xl outline-none transition-colors focus:border-[#810100] ${
                  errors.email ? "border-[#810100]" : "border-[#1B1717]/40"
                }`}
              />
              {errors.email && <p className="mt-2 text-sm text-[#810100]">{errors.email}</p>}
            </label>
          </div>

          <Dropdown
            label="What are you looking for?"
            options={PRODUCT_PREFERENCES}
            value={productPreference}
            onChange={setProductPreference}
            placeholder="Choose a style"
            error={errors.productPreference}
          />

          <Dropdown
            label="Where are you in your mirror-buying journey?"
            options={PURCHASE_INTENTS}
            value={purchaseIntent}
            onChange={setPurchaseIntent}
            placeholder="Choose one"
            error={errors.purchaseIntent}
          />

          <div>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="group inline-flex items-center gap-3 rounded-md bg-[#810100] px-10 py-5 font-semibold uppercase tracking-[0.15em] text-[#EDEBDD] transition-all hover:bg-[#630000] hover:shadow-lg disabled:opacity-60"
            >
              {status === "submitting" ? "Sending…" : "Send enquiry"}
            </button>
            {serverError && (
              <p role="alert" className="mt-4 text-sm text-[#810100]">
                {serverError}
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
