"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { trackingLinkFor } from "@/lib/tracking/prefill";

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
    script.addEventListener("error", () => resolve(false));
  });
}

type Status = "idle" | "paying" | "paid" | "error";

/**
 * One step only: the customer reviews the order and pays. Magic Checkout collects the contact and the delivery
 * address inside Razorpay's window, so the address is never typed twice.
 */
export function RazorpayCheckout() {
  const { cart, subtotal, clearCart, closeCart } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [orderName, setOrderName] = useState("");

  const pay = async () => {
    if (cart.length === 0) return;
    setStatus("paying");
    setMessage("");

    try {
      const loaded = await loadMagicCheckout();
      if (!loaded || !window.Razorpay) throw new Error("Payment could not be loaded. Please try again.");

      // The server prices the cart from Shopify. The browser sends only variant IDs and quantities.
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({ merchandiseId: i.variantId, quantity: i.quantity })),
        }),
      });
      const order = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) throw new Error(order.error || "We could not start your payment. Please try again.");

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "JuztMirrors",
        description: "Acrylic mirrors",
        one_click_checkout: true,
        theme: { color: "#810100" },
        modal: { ondismiss: () => setStatus("idle") },
        handler: async (response: RazorpayResponse) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const result = await verifyRes.json().catch(() => ({}));
          // Success means the Shopify order exists. The server says so only after every check has passed.
          if (verifyRes.ok && result.verified && result.orderName) {
            // After a confirmed payment: empty the cart, close the cart drawer, and show the success screen.
            clearCart();
            closeCart();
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
    return <PaymentSuccess orderName={orderName} paymentId={paymentId} />;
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
    <section className="mx-auto grid max-w-5xl gap-12 px-4 py-12 md:grid-cols-[1fr_380px] md:px-8 lg:py-16">
      <div className="space-y-8">
        <header>
          <p className="text-xs uppercase tracking-[0.2em] opacity-70">Checkout</p>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl">Review and pay</h1>
          <p className="mt-4 max-w-md opacity-80">
            Enter your contact and delivery address once, in the secure payment window that opens next.
          </p>
        </header>

        <button
          type="button"
          onClick={pay}
          disabled={status === "paying"}
          className="w-full rounded-md bg-[#810100] px-8 py-5 font-sans text-sm font-semibold uppercase tracking-[0.15em] text-[#EDEBDD] transition-colors hover:bg-[#630000] disabled:opacity-60"
        >
          {status === "paying" ? "Opening payment…" : "Pay securely"}
        </button>

        {status === "error" && message && (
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
      <p className="mt-3 text-xs opacity-70">Keep your order number. You can track the order at any time without an account.</p>

      <div className="mt-10 flex flex-col items-center gap-6">
        <Link href={trackingLinkFor(orderName)} className="inline-block border-b border-[#810100] pb-1 text-sm uppercase tracking-widest text-[#810100] hover:text-[#630000]">
          Track this order
        </Link>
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
