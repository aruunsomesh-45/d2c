"use client";

import React from "react";
import Image from "next/image";
import { Phone } from "lucide-react";
import { OneQuestionFlow } from "@/components/contact/OneQuestionFlow";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export function ContactSection() {
  return (
    <section id="contact" className="py-14 sm:py-20 lg:py-24 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start lg:items-center">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight text-[#1B1717] leading-tight">
                Let&apos;s Build Your Dream Reflection
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5D5552] font-sans font-normal leading-relaxed">
                Whether you want a custom dimension pop silhouette for your cafe, need personalized wedding mirror guestbooks, or have questions regarding ongoing orders — our design studio responds within 24 hours.
              </p>
            </div>

            {/* Dedicated Custom Mirror Option Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F5F3E9] border border-[#C9C4B5] shadow-xs relative overflow-hidden">
              <div className="flex items-center gap-2 text-[#810100] text-xs font-mono uppercase tracking-wider font-bold mb-2">
                <span>Bespoke Custom Mirror Studio</span>
              </div>
              <h3 className="text-base sm:text-lg font-serif font-bold text-[#1B1717] mb-1.5">
                Have a Custom Shape or Dimension in Mind?
              </h3>
              <p className="text-xs text-[#5D5552] font-sans leading-relaxed mb-3">
                From oversized commercial fisheye installations to bespoke laser-cut silhouette logos and wedding keepsake mirrors, our Bengaluru atelier builds 1-of-1 pieces tailored to your exact CAD specs or sketches.
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-[#1B1717]">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#810100] font-bold">—</span>
                  <span>Any Size: 12&quot; to 72&quot;</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#810100] font-bold">—</span>
                  <span>Custom Shapes &amp; Vectors</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#810100] font-bold">—</span>
                  <span>Matte, Tinted &amp; Neon Rims</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#810100] font-bold">—</span>
                  <span>24h 3D CAD Mockup</span>
                </div>
              </div>
            </div>

            {/* Support channels */}
            <div className="space-y-4 pt-4 border-t border-[#C9C4B5]">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#F5F3E9] rounded-xl text-[#810100] border border-[#C9C4B5] shrink-0">
                  <Phone className="w-5 h-5 text-[#810100]" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#1B1717] font-semibold">Phone</h3>
                  <p className="text-[#5D5552] text-xs mt-0.5 font-sans font-normal">
                    <a href="tel:+919442563731" className="hover:text-[#810100] transition-colors">+91 94425 63731</a>
                    {" / "}
                    <a href="tel:+919566685399" className="hover:text-[#810100] transition-colors">+91 95666 85399</a>
                  </p>
                </div>
              </div>

              <a
                href="https://wa.me/message/5YV2AUOGPQF2D1"
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3.5 group cursor-pointer"
                aria-label="Message JuztMirrors on WhatsApp"
              >
                <div className="p-2.5 bg-[#F5F3E9] rounded-xl text-[#810100] border border-[#C9C4B5] shrink-0 group-hover:border-[#810100] transition-colors">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.25.7-1.44 1.34-1.99 1.42-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.91 2.21.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.48.12.66-.07.18-.2.76-.89.96-1.19.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.08.12.08.7-.17 1.4z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#1B1717] font-semibold group-hover:text-[#810100] transition-colors">
                    WhatsApp Studio Desk
                  </h3>
                  <p className="text-[#5D5552] text-xs mt-0.5 font-sans font-normal group-hover:underline underline-offset-4">
                    Message us on WhatsApp (Mon–Sat, 10 AM – 7 PM IST)
                  </p>
                </div>
              </a>

              <div className="pt-2">
                <a
                  href="/brochure/juztmirrors-brochure.pdf"
                  download
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C9C4B5] bg-[#F5F3E9] px-4 py-2.5 text-xs font-sans font-semibold text-[#1B1717] hover:border-[#810100] hover:text-[#810100] transition-colors"
                >
                  <span>Download Studio Brochure (PDF)</span>
                </a>
              </div>
            </div>

            {/* Social & Community Channels */}
            <div className="pt-4 border-t border-[#C9C4B5]">
              <h3 className="font-sans text-xs uppercase tracking-wider text-[#1B1717] font-semibold mb-3">
                Connect Across Networks
              </h3>
              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="https://www.linkedin.com/company/juztmirrors"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[#5D5552] hover:text-[#810100] transition-colors text-xs font-sans group cursor-pointer"
                  aria-label="JuztMirrors on LinkedIn"
                >
                  <Image
                    src="/icons/linkedin.png"
                    alt="LinkedIn"
                    width={20}
                    height={20}
                    suppressHydrationWarning
                    className="w-4 h-4 object-contain rounded-xs transition-transform group-hover:scale-110"
                  />
                  <span className="font-medium">LinkedIn</span>
                </a>

                <a
                  href="https://reddit.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[#5D5552] hover:text-[#810100] transition-colors text-xs font-sans group cursor-pointer"
                  aria-label="JuztMirrors on Reddit"
                >
                  <Image
                    src="/icons/reddit.png"
                    alt="Reddit"
                    width={20}
                    height={20}
                    suppressHydrationWarning
                    className="w-4 h-4 object-contain rounded-full transition-transform group-hover:scale-110"
                  />
                  <span className="font-medium">Reddit</span>
                </a>

                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[#5D5552] hover:text-[#810100] transition-colors text-xs font-sans group cursor-pointer"
                  aria-label="JuztMirrors on Instagram"
                >
                  <InstagramIcon className="w-4 h-4 transition-transform group-hover:scale-110 group-hover:text-[#810100]" />
                  <span className="font-medium">Instagram</span>
                </a>
              </div>
            </div>
          </div>

          {/* Form Side: Qualification Flow */}
          <div className="lg:col-span-7 flex items-center justify-center w-full">
            <OneQuestionFlow />
          </div>
        </div>
      </div>
    </section>
  );
}
