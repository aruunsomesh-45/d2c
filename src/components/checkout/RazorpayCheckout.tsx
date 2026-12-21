"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { depositPaise, PREORDER_DEPOSIT_PERCENT } from "@/lib/checkout/preorder";

const MAGIC_CHECKOUT_SRC = "https://checkout.razorpay.com/v1/magic-checkout.js";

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

/** Loads Razorpay Magic Checkout once. Resolves false if the script cannot be loaded. */
function loadMagicCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${MAGIC_CHECKOUT_SRC}"]`);
    const script = existing ?? document.createElement("script");
    if (!existing) {
      script.src = MAGIC_CHECKOUT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
    script.addEventListener("error", () => { script.remove(); resolve(false); });
  });
}

type Status = "confirming" | "pending" | "idle" | "paying" | "paid" | "error";

/**
 * One step only: the customer reviews the order and pays. Magic Checkout collects the contact and the delivery
 * address inside Razorpay's window, so the address is never typed twice.
 */
export function RazorpayCheckout() {
  const { cart, subtotal, clearCart, closeCart } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const locked = useRef(false);
  const attempt = useRef("");
  const [message, setMessage] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [orderName, setOrderName] = useState("");
  const [discountInput, setDiscountInput] = useState("");
  const [discount, setDiscount] = useState<{ code: string; totalRupees: number; savingRupees: number } | null>(null);
  const [discountError, setDiscountError] = useState("");
  const [checkingDiscount, setCheckingDiscount] = useState(false);
  const [offers, setOffers] = useState<{ code: string; label: string }[]>([]);

  const [offersUnavailable, setOffersUnavailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/offers", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("Offers unavailable");
        return r.json();
      })
      .then((d) => setOffers(Array.isArray(d.offers) ? d.offers : []))
      .catch(() => {
        if (!controller.signal.aborted) setOffersUnavailable(true);
      });
    return () => controller.abort();
  }, []);

  // Pre-orders: only the deposit is paid now. The server works out the same amount from Shopify's prices.
  const preorderCart = cart.some((i) => i.preorder);
  const cartPaise = cart.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0);
  const depositNowPaise = depositPaise(
    cart.map((i) => ({ unitPaise: Math.round(i.price * 100), quantity: i.quantity, preorder: Boolean(i.preorder) }))
  );
  const balanceLaterPaise = cartPaise - depositNowPaise;
  const rupees = (paise: number) => (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Checks the code against the current cart before payment. The code is only used once payment is confirmed.
  // A tapped offer passes its code in directly; otherwise the typed code is used.
  const applyDiscount = async (codeToApply?: string) => {
    const code = (codeToApply ?? discountInput).trim();
    if (!code) return;
    setDiscountInput(code);
    setCheckingDiscount(true);
    setDiscountError("");
    try {
      const res = await fetch("/api/discount/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({ merchandiseId: i.variantId, quantity: i.quantity })),
          code,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        setDiscount(null);
        setDiscountError(data.error || "This discount code is not valid.");
        return;
      }
      setDiscount({ code: data.code, totalRupees: data.totalPaise / 100, savingRupees: data.savingPaise / 100 });
    } catch {
      setDiscountError("Connection problem. Please try again.");
    } finally {
      setCheckingDiscount(false);
    }
  };

  const removeDiscount = () => {
    setDiscount(null);
    setDiscountError("");
  };

  const pay = async () => {
    if (cart.length === 0 || locked.current) return;
    locked.current = true;
    setStatus("paying");
    setMessage("");

    try {
      const loaded = await loadMagicCheckout();
      if (!loaded || !window.Razorpay) throw new Error("Payment could not be loaded. Please try again.");

      // The server prices the cart from Shopify. The browser sends only variant IDs and quantities.
      if (!attempt.current) {
        attempt.current = crypto.randomUUID();
        try {
          attempt.current = sessionStorage.getItem("jm-checkout") || attempt.current;
          sessionStorage.setItem("jm-checkout", attempt.current);
        } catch { /* keep the in-memory attempt */ }
      }
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attempt: attempt.current,
          items: cart.map((i) => ({
            merchandiseId: i.variantId,
            quantity: i.quantity,
            ...(i.customAttributes?.length ? { attributes: i.customAttributes } : {}),
          })),
          // Codes cannot be combined with pre-orders, so none is sent for a pre-order cart.
          discountCode: preorderCart ? "" : discount?.code ?? "",
        }),
      });
      const order = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) throw new Error(order.error || "We could not start your payment. Please try again.");

      let submitted = false;
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "JuztMirrors",
        description: "Acrylic mirrors",
        one_click_checkout: true,
        theme: { color: "#810100" },
        modal: { ondismiss: () => { if (!submitted) { locked.current = false; setStatus("idle"); } } },
        handler: async (response: RazorpayResponse) => {
          if (submitted) return;
          submitted = true;
          setStatus("confirming");
          const verify = () => fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
            signal: AbortSignal.timeout(45000),
          }).catch(() => null);
          let verifyRes = await verify();
          for (const delay of [1500,3500]) {
            if (verifyRes && verifyRes.status !== 503) break;
            await new Promise(resolve => setTimeout(resolve,delay));
            verifyRes = await verify();
          }
          if (!verifyRes) {
            setStatus("pending");
            setMessage(`We could not confirm payment ${response.razorpay_payment_id}. Please contact support before paying again.`);
            return;
          }
          const result = await verifyRes.json().catch(() => ({}));
          // Success means the Shopify order exists. The server says so only after every check has passed.
          if (verifyRes.ok && result.verified && result.orderName) {
            // After a confirmed payment: empty the cart, close the cart drawer, and show the success screen.
            try { sessionStorage.removeItem("jm-checkout"); } catch { /* storage disabled */ }
            attempt.current = "";
            clearCart();
            closeCart();
            setPaymentId(response.razorpay_payment_id);
            setOrderName(result.orderName);
            setStatus("paid");
          } else {
            if (result.refunded) {
              locked.current = false;
              attempt.current = "";
              try { sessionStorage.removeItem("jm-checkout"); } catch { /* storage disabled */ }
            }
            setStatus(result.refunded ? "error" : "pending");
            setMessage(
              result.error ||
                `We could not confirm your payment. Keep your payment reference (${response.razorpay_payment_id}) and contact us.`
            );
          }
        },
      });
      rzp.on("payment.failed", (resp) => {
        if (submitted) return;
        setStatus("error");
        setMessage(resp.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
    } catch (err) {
      locked.current = false;
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  if (status === "paid") {
    return <PaymentSuccess orderName={orderName} paymentId={paymentId} />;
  }

  if (cart.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h1 className="font-serif text-4xl md:text-5xl">Checkout</h1>
        <h2 className="mt-6 text-xl font-serif">Order summary</h2>
        <p className="mt-4">Your bag is empty</p>
        <p className="mt-5 opacity-80">Add a mirror to begin checkout.</p>
        <Link href="/collections/all" className="mt-10 inline-block border-b border-[#1B1717] pb-1 text-sm uppercase tracking-widest hover:text-[#810100] hover:border-[#810100]">
          Browse mirrors
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-5xl gap-12 px-4 py-12 md:grid-cols-[1fr_380px] md:px-8 lg:py-16">
      <div className="space-y-8">
        <header>
          <p className="text-xs uppercase tracking-[0.2em] opacity-70">Checkout</p>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl">Checkout</h1>
          <p className="mt-4 max-w-md opacity-80">
            Enter your contact and delivery address once, in the secure payment window that opens next.
          </p>
        </header>

        {preorderCart ? (
          <div className="rounded-xl border border-dashed border-[#810100]/50 bg-[#F5F3E9] p-4 text-sm">
            <p className="font-medium">Promo codes aren&apos;t available on pre-orders.</p>
            <p className="mt-1 text-xs opacity-70">
              To use a code, remove the pre-order item from your cart and check out with your other items.
            </p>
          </div>
        ) : (
        <section aria-label="Promo code" className="rounded-xl border border-[#C9C4B5] bg-[#F5F3E9] p-4 text-sm">
          {discount ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#810100] text-[#EDEBDD]">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <p className="font-medium">
                    <span className="font-mono">{discount.code}</span> applied
                  </p>
                  <p className="text-xs opacity-70">You save ₹{discount.savingRupees.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} on this order.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeDiscount}
                className="shrink-0 rounded-md px-2 py-1 text-xs uppercase tracking-wider text-[#810100] underline underline-offset-2 hover:text-[#630000]"
              >
                Remove
              </button>
            </div>
          ) : (
            <>
              <label htmlFor="discount-code" className="block text-sm font-medium">
                Have a promo code?
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="discount-code"
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && discountInput.trim() && !checkingDiscount) {
                      e.preventDefault();
                      applyDiscount();
                    }
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="Enter code"
                  aria-invalid={Boolean(discountError)}
                  aria-describedby={discountError ? "discount-error" : undefined}
                  className="min-h-11 min-w-0 flex-1 rounded-md border border-[#C9C4B5] bg-[#EDEBDD] px-3 font-mono text-sm uppercase outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100]"
                />
                <button
                  type="button"
                  onClick={() => applyDiscount()}
                  disabled={checkingDiscount || !discountInput.trim()}
                  className="min-h-11 shrink-0 rounded-md bg-[#810100] px-5 text-xs font-semibold uppercase tracking-wider text-[#EDEBDD] hover:bg-[#630000] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {checkingDiscount ? "Checking…" : "Apply"}
                </button>
              </div>
              {discountError && (
                <p id="discount-error" role="alert" className="mt-2 text-xs text-[#810100]">
                  {discountError}
                </p>
              )}
              {offersUnavailable && (
                <p role="status" className="mt-2 text-xs opacity-75">
                  Offers are temporarily unavailable. You can still enter a code above.
                </p>
              )}
              {offers.length > 0 && (
                <div className="mt-4 border-t border-[#C9C4B5] pt-4">
                  <p className="text-xs uppercase tracking-[0.15em] opacity-70">Choose one offer</p>
                  <ul className="mt-2 space-y-2">
                    {offers.map((o) => (
                      <li key={o.code}>
                        <button
                          type="button"
                          onClick={() => applyDiscount(o.code)}
                          disabled={checkingDiscount}
                          aria-label={`Apply code ${o.code}, ${o.label}`}
                          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md border border-dashed border-[#810100]/60 bg-[#EDEBDD] px-3 py-2 text-left hover:border-[#810100] hover:bg-[#810100]/5 disabled:opacity-50"
                        >
                          <span>
                            <span className="block font-mono text-sm font-semibold">{o.code}</span>
                            <span className="block text-xs opacity-70">{o.label}</span>
                          </span>
                          <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-[#810100]">Tap to apply</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </section>
        )}
        <button
          type="button"
          onClick={pay}
          disabled={["paying", "confirming", "pending"].includes(status) || checkingDiscount}
          className="w-full rounded-md bg-[#810100] px-8 py-5 font-sans text-sm font-semibold uppercase tracking-[0.15em] text-[#EDEBDD] transition-colors hover:bg-[#630000] disabled:opacity-60"
        >
          {status === "pending" ? "Payment needs confirmation" : status === "confirming" ? "Confirming payment..." : status === "paying"
            ? "Opening payment…"
            : preorderCart
            ? `Pay deposit ₹${rupees(depositNowPaise)} securely`
            : "Pay securely"}
        </button>

        {(status === "error" || status === "pending") && message && (
          <p role="alert" className="text-sm text-[#810100]">
            {message}
          </p>
        )}

        <p className="text-xs opacity-70">
          Payments are processed by Razorpay. Your card details are never stored on this site. Shipping and taxes are
          confirmed in the payment window.
        </p>
      </div>

      <aside className="h-fit rounded-md border border-[#C9C4B5] bg-[#F5F3E9] p-6 md:sticky md:top-28">
        <h2 className="font-serif text-2xl">Order summary</h2>
        <ul className="mt-6 divide-y divide-[#C9C4B5]">
          {cart.map((item) => (
            <li key={item.lineKey || item.variantId} className="flex gap-4 py-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-[#C9C4B5] bg-[#EDEBDD]">
                {(item.customPreview?.designPath || item.imageUrl) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.customPreview?.designPath || item.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1B1717] text-[10px] text-[#EDEBDD]">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium">{item.title}</p>
                {item.variantTitle && <p className="opacity-70">{item.variantTitle}</p>}
                {item.customPreview?.sourceLabel && (
                  <p className="text-xs text-[#810100]">{item.customPreview.sourceLabel}</p>
                )}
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
          {discount && (
            <div className="flex justify-between">
              <dt className="opacity-80">Discount ({discount.code})</dt>
              <dd>−₹{discount.savingRupees.toLocaleString("en-IN")}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="opacity-80">Shipping</dt>
            <dd className="opacity-70">Free express delivery</dd>
          </div>
          {preorderCart ? (
            <>
              <div className="flex justify-between border-t border-[#C9C4B5] pt-3 text-base font-semibold">
                <dt>Due now ({PREORDER_DEPOSIT_PERCENT}% deposit)</dt>
                <dd>₹{rupees(depositNowPaise)}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="opacity-80">Balance, before shipping</dt>
                <dd>₹{rupees(balanceLaterPaise)}</dd>
              </div>
            </>
          ) : (
            <div className="flex justify-between border-t border-[#C9C4B5] pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>₹{(discount ? discount.totalRupees : subtotal).toLocaleString("en-IN")}</dd>
            </div>
          )}
        </dl>
      </aside>
    </section>
  );
}

/** After payment: the order number, the payment reference, a copy button for each, and a link to track the order. */
/** Seconds before the success screen returns the customer to the homepage. */
const HOME_REDIRECT_SECONDS = 20;

function PaymentSuccess({ orderName, paymentId }: { orderName: string; paymentId: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(HOME_REDIRECT_SECONDS);

  // Count down, then return to the homepage. Stops if the customer leaves the page first.
  useEffect(() => {
    if (secondsLeft <= 0) {
      window.location.assign("/");
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);
  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };
  const buttonClass = "ml-2 rounded border border-[#C9C4B5] px-2 py-0.5 text-[11px] uppercase tracking-wider hover:border-[#810100] hover:text-[#810100]";

  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center" aria-live="polite">
      <p className="text-xs uppercase tracking-[0.2em] opacity-70">Thank you</p>
      <h1 className="mt-4 font-serif text-4xl md:text-5xl">Payment received</h1>

      <dl className="mx-auto mt-8 max-w-sm space-y-3 text-left text-sm">
        <div className="flex items-center justify-between gap-3 border-b border-[#C9C4B5] pb-2">
          <dt className="opacity-70">Order number</dt>
          <dd className="font-mono">
            {orderName}
            <button type="button" className={buttonClass} onClick={() => copy("order", orderName)}>
              {copied === "order" ? "Copied" : "Copy"}
            </button>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-b border-[#C9C4B5] pb-2">
          <dt className="opacity-70">Payment reference</dt>
          <dd className="break-all font-mono text-xs">
            {paymentId}
            <button type="button" className={buttonClass} onClick={() => copy("payment", paymentId)}>
              {copied === "payment" ? "Copied" : "Copy"}
            </button>
          </dd>
        </div>
      </dl>

      <p className="mt-8 opacity-80">
        A confirmation will be sent to your email. Your tracking number will be emailed when your order ships.
      </p>
      <p className="mt-3 text-xs opacity-70">Keep your order number for your records.</p>

      <div className="mt-10 flex flex-col items-center gap-6">
        <Link href="/" className="inline-block border-b border-[#810100] pb-1 text-sm uppercase tracking-widest text-[#810100] hover:text-[#630000]">
          Back to homepage
        </Link>
        <Link href="/collections/all" className="inline-block border-b border-[#1B1717] pb-1 text-sm uppercase tracking-widest hover:text-[#810100] hover:border-[#810100]">
          Continue shopping
        </Link>
        <p className="text-xs opacity-70" aria-live="polite">
          Taking you to the homepage in {secondsLeft} second{secondsLeft === 1 ? "" : "s"}.
        </p>
      </div>
    </section>
  );
}
