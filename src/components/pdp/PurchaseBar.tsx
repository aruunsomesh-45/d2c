"use client";

import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Minus, Plus, ArrowRight } from "lucide-react";

interface Props {
  anchor: RefObject<HTMLButtonElement | null>;
  title: string;
  price: number;
  original: number | null;
  deposit: number;
  quantity: number;
  change: (n: number) => void;
  purchase: (checkout: boolean) => void;
  busy: boolean;
  hidden: boolean;
}

const money = (amount: number) => "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function Quantity({ quantity, change, busy }: Pick<Props, "quantity" | "change" | "busy">) {
  return (
    <div role="group" aria-label="Quantity" className="inline-flex shrink-0 items-center rounded-xl border border-[#C9C4B5] bg-white text-sm tabular-nums">
      <button type="button" aria-label="Decrease quantity" disabled={busy || quantity <= 1} onClick={() => change(quantity - 1)} className="grid size-10 place-items-center disabled:opacity-30"><Minus size={16} /></button>
      <output className="min-w-6 text-center font-semibold">{quantity}</output>
      <button type="button" aria-label="Increase quantity" disabled={busy} onClick={() => change(quantity + 1)} className="grid size-10 place-items-center disabled:opacity-30"><Plus size={16} /></button>
    </div>
  );
}

export function PurchaseBar({ anchor, title, price, original, deposit, quantity, change, purchase, busy, hidden }: Props) {
  const [pastButton, setPastButton] = useState(false);
  useEffect(() => {
    const button = anchor.current;
    if (!button) return;
    const update = () => setPastButton(button.getBoundingClientRect().bottom <= 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [anchor]);

  if (!pastButton || hidden) return null;
  const savings = original && original > price ? original - price : 0;
  const action = "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold disabled:opacity-60 sm:px-5 sm:whitespace-nowrap";
  return createPortal(
    <aside aria-label="Quick purchase" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#C9C4B5] bg-[#F5F3E9] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-[#1B1717] shadow-[0_-6px_24px_#1b171710]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 lg:px-8">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-[#5D5552]">{title}</p>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <strong className="text-xl tabular-nums">{money(price * quantity)}</strong>
            {savings > 0 && original && <>
              <s className="text-xs text-[#5D5552]">{money(original * quantity)}</s>
              <span className="text-xs font-semibold text-[#810100]">Save {money(savings * quantity)}</span>
            </>}
          </div>
          {deposit > 0 && <p className="text-xs">Pre-order · {money(deposit / 100)} due now</p>}
        </div>
        <Quantity quantity={quantity} change={change} busy={busy} />
        <div className="flex w-full gap-2 md:w-auto">
          <button type="button" disabled={busy} className={action + " border border-[#810100] text-[#810100]"} onClick={() => purchase(false)}>Add to cart</button>
          <button type="button" disabled={busy} className={action + " bg-[#810100] text-white"} onClick={() => purchase(true)}>Checkout <ArrowRight size={16} /></button>
        </div>
      </div>
    </aside>,
    document.body
  );
}
