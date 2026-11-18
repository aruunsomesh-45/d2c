"use client";

import React from "react";
import Image from "next/image";
import { Mail, MessageSquare, MapPin, Sparkles } from "lucide-react";
import { OneQuestionFlow } from "@/components/contact/OneQuestionFlow";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export function ContactSection() {
  return (
    <section id="contact" className="py-14 sm:py-20 lg:py-24 bg-[#EDEBDD] text-[#1B1717] border-b border-[#C9C4B5] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1717]/5 border border-[#1B1717]/15 text-[11px] sm:text-xs font-sans text-[#810100] mb-3 tracking-widest uppercase font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#810100]" />
                <span>STUDIO CONCIERGE &amp; COMMISSIONS</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight text-[#1B1717] leading-tight">
                Let&apos;s Build Your Dream Reflection<span className="text-[#810100]">.</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5D5552] font-sans font-normal leading-relaxed">
                Whether you want a custom dimension pop silhouette for your cafe, need personalized wedding mirror guestbooks, or have questions regarding ongoing orders — our design studio responds within 24 hours.
              </p>
            </div>

            {/* Dedicated Custom Mirror Option Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F5F3E9] border border-[#C9C4B5] shadow-xs relative overflow-hidden">
              <div className="flex items-center gap-2 text-[#810100] text-xs font-mono uppercase tracking-wider font-bold mb-2">
                <Sparkles className="w-4 h-4 text-[#810100]" />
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
                  <span className="w-1.5 h-1.5 rounded-full bg-[#810100]" />
                  <span>Any Size: 12&quot; to 72&quot;</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#810100]" />
                  <span>Custom Shapes &amp; Vectors</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#810100]" />
                  <span>Matte, Tinted &amp; Neon Rims</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#810100]" />
                  <span>24h 3D CAD Mockup</span>
                </div>
              </div>
            </div>

            {/* Support channels */}
            <div className="space-y-4 pt-4 border-t border-[#C9C4B5]">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#F5F3E9] rounded-xl text-[#810100] border border-[#C9C4B5] shrink-0">
                  <Mail className="w-5 h-5 text-[#810100]" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#1B1717] font-semibold">Direct Email</h3>
                  <p className="text-[#5D5552] text-xs mt-0.5 break-all sm:break-normal font-sans font-normal">concierge@juztmirrors.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#F5F3E9] rounded-xl text-[#810100] border border-[#C9C4B5] shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#1B1717] font-semibold">WhatsApp Studio Desk</h3>
                  <p className="text-[#5D5552] text-xs mt-0.5 font-sans font-normal">+91 98765 43210 (Mon–Sat, 10 AM – 7 PM IST)</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#F5F3E9] rounded-xl text-[#810100] border border-[#C9C4B5] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#1B1717] font-semibold">Studio Workshop</h3>
                  <p className="text-[#5D5552] text-xs mt-0.5 font-sans font-normal">Laser Craft Unit 4B, Industrial Estate, Bengaluru, India</p>
                </div>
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
                    className="w-4 h-4 object-contain rounded-full transition-transform group-hover:scale-110"
                  />
                  <span className="font-medium">Reddit</span>
                </a>

                <a
                  href="https://threads.net"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[#5D5552] hover:text-[#810100] transition-colors text-xs font-sans group cursor-pointer"
                  aria-label="JuztMirrors on Threads"
                >
                  <Image
                    src="/icons/threads.png"
                    alt="Threads"
                    width={20}
                    height={20}
                    className="w-4 h-4 object-contain rounded-xs transition-transform group-hover:scale-110"
                  />
                  <span className="font-medium">Threads</span>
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
