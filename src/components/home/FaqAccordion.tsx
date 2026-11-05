"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: "How do I mount the mirror without drilling nails or damaging walls?",
      a: "Every juztmirrors order arrives with our Zero-Damage Mounting Kit. Because our cast acrylic is up to 5x lighter than traditional glass, you can use our included heavy-duty 3M Command interlocking strips to firmly adhere it to painted drywall, tile, wood, or wallpaper without drills or holes. For our large convex mirrors, a heavy-duty ball-and-socket swivel bracket and hardware are also included.",
    },
    {
      q: "What is your 100% Zero-Risk Transit Damage Guarantee?",
      a: "We ship all mirrors packed in double-fluted shock-absorbing corner guards, high-density EPE foam, and sealed wooden outer crates. In the rare event your mirror arrives cracked or damaged, simply WhatsApp a photo to our support team within 24 hours of delivery. We will immediately ship an identical brand-new replacement at absolutely zero cost to you.",
    },
    {
      q: "Does cast acrylic warp or distort reflections like cheap mirrors?",
      a: "No! Cheap plastic peel-and-stick sheets distort because they are only 0.5mm thin and bend over wall unevenness. At juztmirrors, we use rigid 3.0mm and 4.0mm virgin cast optical acrylic sheets backed with distortion-resistant silvering that provides true, glass-like 1:1 reflections.",
    },
    {
      q: "How fast is shipping and which pin codes do you deliver to?",
      a: "We offer Free Express Courier Delivery to all 19,000+ pin codes across India via BlueDart, Delhivery, and DTDC. Metro orders (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai) arrive in 2–4 business days. Other cities arrive in 4–6 business days. Tracking details are sent automatically via SMS and WhatsApp.",
    },
    {
      q: "Which payment options are accepted?",
      a: "Our checkout is powered directly by Shopify Payments and Razorpay. We support UPI (Google Pay, PhonePe, Paytm), Credit & Debit cards (Visa, MasterCard, RuPay, Amex), Net Banking across all Indian banks, and EMI options on eligible cards.",
    },
    {
      q: "How should I clean and maintain my acrylic mirror?",
      a: "Use a clean, ultra-soft microfiber cloth (one is included inside your box) gently dampened with water or a mild soapy solution. Never use harsh ammonia-based glass cleaners (like generic Colin) or abrasive paper towels on acrylic.",
    },
  ];

  return (
    <section id="faq" className="py-24 bg-[#f9f5ea] text-[#141414] border-t border-[#e5e0cb] scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#fefff5] border border-[#e5e0cb] text-xs font-mono text-[#736e4e] mb-3 shadow-sm font-medium">
            <HelpCircle className="w-3.5 h-3.5 text-[#660707]" />
            <span>COMMONLY ASKED QUESTIONS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-[#141414]">
            Frequently Asked Questions<span className="text-[#660707]">.</span>
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-[#fefff5] rounded-xl border border-[#e5e0cb] overflow-hidden shadow-sm hover:border-[#141414]/30 transition-colors"
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-[#f8f3dd]/40 transition-colors cursor-pointer"
              >
                <span className="text-sm sm:text-base font-medium text-[#141414]">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#736e4e] shrink-0 transition-transform duration-300 ${
                    openIdx === idx ? "rotate-180 text-[#660707]" : ""
                  }`}
                />
              </button>

              {openIdx === idx && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#3a392d] font-sans leading-relaxed border-t border-[#e5e0cb]/60">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
