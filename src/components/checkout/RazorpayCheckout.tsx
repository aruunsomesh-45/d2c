"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { validateShipping, type ShippingInput } from "@/lib/checkout/shipping";

const RAZORPAY_SRC = "https://checkout.razorpay.com/v1/checkout.js";

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", cb: (resp: { error?: { description?: string } }) => void) => void;
};
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

/** Loads the Razorpay checkout script once. Resolves false if it cannot be loaded. */
function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_SRC}"]`);
    const script = existing ?? document.createElement("script");
    if (!existing) {
      script.src = RAZORPAY_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
    script.addEventListener("error", () => resolve(false));
  });
}

type Errors = Partial<Record<keyof ShippingInput, string>>;
type Status = "idle" | "paying" | "paid" | "error";

const fieldClass = (hasError: boolean) =>
  `w-full rounded-md border bg-[#F8F8FB] px-4 py-3 font-sans text-base text-[#1B1717] outline-none transition-colors focus:border-[#810100] ${
    hasError ? "border-[#810100]" : "border-[#C9C4B5]"
  }`;

export function RazorpayCheckout() {
  const { cart, subtotal, clearCart } = useCart();
  const [form, setForm] = useState<ShippingInput>({
    name: "",
    email: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [orderName, setOrderName] = useState("");

  const set = (key: keyof ShippingInput) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const check = validateShipping({ ...form, phone: `${countryCode}${phoneDigits}` });
    if (!check.ok) {
      setErrors(check.errors);
      setMessage("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    setMessage("");
    setStatus("paying");

    try {
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) throw new Error("Payment could not be loaded. Please try again.");

      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({ merchandiseId: i.variantId, quantity: i.quantity })),
          shipping: check.value,
        }),
      });
      const order = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) {
        if (order.errors) setErrors(order.errors);
        throw new Error(order.error || "We could not start your payment. Please try again.");
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "JuztMirrors",
        description: "Acrylic mirrors",
        prefill: { name: check.value.name, email: check.value.email, contact: check.value.phone },
        theme: { color: "#810100" },
        modal: { ondismiss: () => setStatus("idle") },
        handler: async (response: RazorpayResponse) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const result = await verifyRes.json().catch(() => ({}));
          // Success means the Shopify order exists. The server only says so after every check has passed.
          if (verifyRes.ok && result.verified && result.orderName) {
            clearCart();
            setPaymentId(response.razorpay_payment_id);
            setOrderName(result.orderName);
            setStatus("paid");
          } else {
            setStatus("error");
            setMessage(
              result.error ||
                `We could not confirm your payment. Keep your payment reference (${response.razorpay_payment_id}) and contact us.`
            );
          }
        },
      });
      rzp.on("payment.failed", (resp) => {
        setStatus("error");
        setMessage(resp.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  if (status === "paid") {
    return (
      <section className="mx-auto max-w-2xl px-6 py-24 text-center" aria-live="polite">
        <p className="text-xs uppercase tracking-[0.2em] opacity-70">Thank you</p>
        <h1 className="mt-4 font-serif text-4xl md:text-5xl">Payment received</h1>
        <p className="mt-5 opacity-80">
          Your order <span className="font-mono">{orderName}</span> is confirmed. Payment reference{" "}
          <span className="font-mono">{paymentId}</span>. A confirmation will be sent to {form.email}.
        </p>
        <Link href="/collections/all" className="mt-10 inline-block border-b border-[#1B1717] pb-1 text-sm uppercase tracking-widest hover:text-[#810100] hover:border-[#810100]">
          Continue shopping
        </Link>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h1 className="font-serif text-4xl md:text-5xl">Your bag is empty</h1>
        <p className="mt-5 opacity-80">Add a mirror to begin checkout.</p>
        <Link href="/collections/all" className="mt-10 inline-block border-b border-[#1B1717] pb-1 text-sm uppercase tracking-widest hover:text-[#810100] hover:border-[#810100]">
          Browse mirrors
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-4 py-12 md:grid-cols-[1fr_380px] md:px-8 lg:py-16">
      <form onSubmit={pay} noValidate className="space-y-10">
        <header>
          <p className="text-xs uppercase tracking-[0.2em] opacity-70">Checkout</p>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl">Delivery details</h1>
        </header>

        <div className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Email</span>
            <input type="email" autoComplete="email" value={form.email} onChange={(e) => set("email")(e.target.value)} className={fieldClass(!!errors.email)} />
            {errors.email && <p className="mt-2 text-sm text-[#810100]">{errors.email}</p>}
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Full name</span>
              <input autoComplete="name" value={form.name} onChange={(e) => set("name")(e.target.value)} className={fieldClass(!!errors.name)} />
              {errors.name && <p className="mt-2 text-sm text-[#810100]">{errors.name}</p>}
            </label>
            <div>
              <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Phone</span>
              <div className="flex gap-2">
                <select aria-label="Country code" value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="rounded-md border border-[#C9C4B5] bg-[#F8F8FB] px-3 py-3">
                  <option value="+91">+91</option>
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                  <option value="+971">+971</option>
                </select>
                <input inputMode="tel" autoComplete="tel-national" value={phoneDigits} onChange={(e) => setPhoneDigits(e.target.value)} className={`${fieldClass(!!errors.phone)} min-w-0 flex-1`} />
              </div>
              {errors.phone && <p className="mt-2 text-sm text-[#810100]">{errors.phone}</p>}
            </div>
          </div>

          <label className="block">
            <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Address</span>
            <input autoComplete="address-line1" value={form.address1} onChange={(e) => set("address1")(e.target.value)} className={fieldClass(!!errors.address1)} />
            {errors.address1 && <p className="mt-2 text-sm text-[#810100]">{errors.address1}</p>}
          </label>

          <label className="block">
            <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">Apartment, suite, landmark (optional)</span>
            <input autoComplete="address-line2" value={form.address2} onChange={(e) => set("address2")(e.target.value)} className={fieldClass(false)} />
          </label>

          <div className="grid gap-5 sm:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">City</span>
              <input autoComplete="address-level2" value={form.city} onChange={(e) => set("city")(e.target.value)} className={fieldClass(!!errors.city)} />
              {errors.city && <p className="mt-2 text-sm text-[#810100]">{errors.city}</p>}
            </label>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">State</span>
              <select value={form.state} onChange={(e) => set("state")(e.target.value)} className={fieldClass(!!errors.state)}>
                <option value="">Select</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.state && <p className="mt-2 text-sm text-[#810100]">{errors.state}</p>}
            </label>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.15em] opacity-70">PIN code</span>
              <input inputMode="numeric" autoComplete="postal-code" value={form.pincode} onChange={(e) => set("pincode")(e.target.value)} className={fieldClass(!!errors.pincode)} />
              {errors.pincode && <p className="mt-2 text-sm text-[#810100]">{errors.pincode}</p>}
            </label>
          </div>
        </div>

        {message && (
          <p role="alert" className="text-sm text-[#810100]">
            {message}
          </p>
        )}

        <div className="space-y-4">
          <button
            type="submit"
            disabled={status === "paying"}
            className="w-full rounded-md bg-[#810100] px-8 py-5 font-sans text-sm font-semibold uppercase tracking-[0.15em] text-[#EDEBDD] transition-colors hover:bg-[#630000] disabled:opacity-60"
          >
            {status === "paying" ? "Opening payment…" : "Pay securely"}
          </button>
          <p className="text-xs opacity-70">
            Payments are processed by Razorpay. Your card details are never stored on this site. Shipping and taxes are
            confirmed before you pay.
          </p>
        </div>
      </form>

      <aside className="h-fit rounded-md border border-[#C9C4B5] bg-[#F5F3E9] p-6 md:sticky md:top-28">
        <h2 className="font-serif text-2xl">Your order</h2>
        <ul className="mt-6 divide-y divide-[#C9C4B5]">
          {cart.map((item) => (
            <li key={item.variantId} className="flex gap-4 py-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-[#C9C4B5] bg-[#EDEBDD]">
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                )}
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1B1717] text-[10px] text-[#EDEBDD]">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium">{item.title}</p>
                {item.variantTitle && <p className="opacity-70">{item.variantTitle}</p>}
              </div>
              <p className="text-sm">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-3 border-t border-[#C9C4B5] pt-6 text-sm">
          <div className="flex justify-between">
            <dt className="opacity-80">Subtotal</dt>
            <dd>₹{subtotal.toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="opacity-80">Shipping</dt>
            <dd className="opacity-70">Confirmed at payment</dd>
          </div>
          <div className="flex justify-between border-t border-[#C9C4B5] pt-3 text-base font-semibold">
            <dt>Total</dt>
            <dd>₹{subtotal.toLocaleString("en-IN")}</dd>
          </div>
        </dl>
      </aside>
    </section>
  );
}
