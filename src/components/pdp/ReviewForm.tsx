"use client";

import { useState, type FormEvent } from "react";

export function ReviewForm({ handle, title }: { handle: string; title: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = new FormData(event.currentTarget);
    setState("sending");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productHandle: handle, productTitle: title, ...Object.fromEntries(data) }),
      });
      if (!response.ok || !(await response.json()).success) throw new Error();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  const field = "mt-1 block w-full rounded-lg border border-[#C9C4B5] bg-white p-3 text-base";
  return (
    <details className="mt-6 max-w-xl">
      <summary className="w-fit cursor-pointer rounded-full border border-[#810100] px-5 py-3 text-sm font-semibold text-[#810100]">Write a review</summary>
      {state === "sent" ? <p role="status" className="mt-4">Thank you! Your review is awaiting approval.</p> : (
        <form onSubmit={submit} className="mt-5 grid gap-4 text-sm">
          <p>Reviewing <strong>{title}</strong></p>
          <label>Display name (optional)<input name="customerName" maxLength={50} className={field} /></label>
          <label>Review title<input name="reviewTitle" required maxLength={100} pattern=".*\S.*" className={field} /></label>
          <label>Your experience<textarea name="reviewContent" required rows={4} maxLength={1500} className={field} /></label>
          <p>Approved reviews appear publicly. Please leave out contact and order details.</p>
          {state === "error" && <p role="alert">We couldn’t save your review. Check your entries and try again.</p>}
          <button disabled={state === "sending"} className="w-fit rounded-lg bg-[#810100] px-6 py-3 text-white disabled:opacity-60">
            {state === "sending" ? "Submitting…" : "Submit review"}
          </button>
        </form>
      )}
    </details>
  );
}
