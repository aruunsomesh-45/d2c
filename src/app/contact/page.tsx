import React from "react";
import Image from "next/image";
import { Mail, MessageSquare, MapPin, Sparkles } from "lucide-react";
import { OneQuestionFlow } from "@/components/contact/OneQuestionFlow";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

export default function ContactPage() {
  return (
    <div className="py-10 sm:py-20 lg:py-24 bg-[#07080A] text-[#EDEBDD] min-h-screen">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <div>
              <span className="text-[#FFC928] bg-white/[0.06] border border-[#FFC928]/30 px-3.5 py-1.5 rounded-full font-sans text-[11px] sm:text-xs uppercase tracking-wider inline-block mb-3 font-semibold">
                Studio Concierge
              </span>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-normal tracking-tight text-[#EDEBDD] leading-tight">
                Let&apos;s Build Your Dream Reflection<span className="text-[#FFC928]">.</span>
              </h1>
              <p className="mt-3 sm:mt-4 text-xs sm:text-sm md:text-base text-[#EDEBDD]/90 font-sans font-normal leading-relaxed">
                Whether you want a custom dimension pop silhouette for your cafe, need personalized wedding mirror guestbooks, or have questions regarding ongoing orders — our design studio responds within 24 hours.
              </p>
            </div>

            {/* Dedicated Custom Mirror Option Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900/90 border border-[#FFC928]/40 shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-2 text-[#FFC928] text-xs font-mono uppercase tracking-wider font-bold mb-2">
                <Sparkles className="w-4 h-4 text-[#FFC928]" />
                <span>Bespoke Custom Mirror Studio</span>
              </div>
              <h3 className="text-base sm:text-lg font-serif font-bold text-[#EDEBDD] mb-1.5">
                Have a Custom Shape or Dimension in Mind?
              </h3>
              <p className="text-xs text-[#EDEBDD]/90 font-sans leading-relaxed mb-3">
                From oversized commercial fisheye installations to bespoke laser-cut silhouette logos and wedding keepsake mirrors, our Bengaluru atelier builds 1-of-1 pieces tailored to your exact CAD specs or sketches.
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-neutral-300">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFC928]" />
                  <span>Any Size: 12&quot; to 72&quot;</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFC928]" />
                  <span>Custom Shapes &amp; Vectors</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFC928]" />
                  <span>Matte, Tinted &amp; Neon Rims</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFC928]" />
                  <span>24h 3D CAD Mockup</span>
                </div>
              </div>
            </div>

            {/* Support channels */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <div className="p-2.5 bg-neutral-800 rounded-xl text-[#FFC928] shrink-0 shadow-xs">
                  <Mail className="w-5 h-5 text-[#FFC928]" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#EDEBDD] font-medium">Direct Email</h3>
                  <p className="text-[#EDEBDD]/80 text-xs mt-0.5 break-all sm:break-normal font-sans font-normal">concierge@juztmirrors.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <div className="p-2.5 bg-neutral-800 rounded-xl text-[#EDEBDD] shrink-0 shadow-xs">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#EDEBDD] font-medium">WhatsApp Studio Desk</h3>
                  <p className="text-[#EDEBDD]/80 text-xs mt-0.5 font-sans font-normal">+91 98765 43210 (Mon–Sat, 10 AM – 7 PM IST)</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <div className="p-2.5 bg-neutral-800 rounded-xl text-[#EDEBDD] shrink-0 shadow-xs">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#EDEBDD] font-medium">Studio Workshop</h3>
                  <p className="text-[#EDEBDD]/80 text-xs mt-0.5 font-sans font-normal">Laser Craft Unit 4B, Industrial Estate, Bengaluru, India</p>
                </div>
              </div>
            </div>

            {/* Social & Community Channels (Glassmorphism Removed) */}
            <div className="pt-4 border-t border-white/10">
              <h3 className="font-sans text-xs uppercase tracking-wider text-[#EDEBDD] font-medium mb-3">
                Connect Across Networks
              </h3>
              <div className="flex flex-wrap items-center gap-6">
                {/* LinkedIn */}
                <a
                  href="https://www.linkedin.com/company/juztmirrors"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-neutral-400 hover:text-[#FFC928] transition-colors text-xs font-sans group cursor-pointer"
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

                {/* Reddit */}
                <a
                  href="https://reddit.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-neutral-400 hover:text-[#FFC928] transition-colors text-xs font-sans group cursor-pointer"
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

                {/* Threads */}
                <a
                  href="https://threads.net"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-neutral-400 hover:text-[#FFC928] transition-colors text-xs font-sans group cursor-pointer"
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

                {/* Instagram */}
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-neutral-400 hover:text-[#FFC928] transition-colors text-xs font-sans group cursor-pointer"
                  aria-label="JuztMirrors on Instagram"
                >
                  <InstagramIcon className="w-4 h-4 transition-transform group-hover:scale-110 group-hover:text-[#FFC928]" />
                  <span className="font-medium">Instagram</span>
                </a>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7 flex items-center justify-center w-full">
            <OneQuestionFlow />
          </div>
        </div>
      </div>
    </div>
  );
}
