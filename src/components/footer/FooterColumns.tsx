import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { FooterSocialHover, FooterAIModels } from "./FooterSocialHover";

export function FooterColumns() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6 lg:gap-6 py-3 sm:py-4">
      {/* 1. Site Index */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#FFC928] mb-4 font-semibold">
          Site Index
        </h5>
        <ul className="space-y-1.5 sm:space-y-2 text-xs text-[#EDEBDD] font-sans font-normal">
          <li>
            <Link href="/collections/all" className="hover:text-[#FFC928] transition-colors">
              All Mirrors
            </Link>
          </li>
          <li>
            <Link href="/collections/convex-selfie" className="hover:text-[#FFC928] transition-colors">
              Convex &amp; Selfie Lenses
            </Link>
          </li>
          <li>
            <Link href="/collections/beverage-silhouettes" className="hover:text-[#FFC928] transition-colors">
              Beverage Silhouettes
            </Link>
          </li>
          <li>
            <Link href="/collections/organic-wavy" className="hover:text-[#FFC928] transition-colors">
              Organic Wavy Profiles
            </Link>
          </li>
          <li>
            <Link href="/collections/pop-culture" className="hover:text-[#FFC928] transition-colors">
              Pop-Culture &amp; Music
            </Link>
          </li>
          <li>
            <Link href="/#faq" className="hover:text-[#FFC928] transition-colors">
              Mounting Guide &amp; FAQs
            </Link>
          </li>
          <li>
            <Link href="/#story" className="hover:text-[#FFC928] transition-colors">
              The juztmirrors Story
            </Link>
          </li>
        </ul>
      </div>

      {/* 2. Social Networks */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#FFC928] mb-4 font-semibold">
          Social Networks
        </h5>
        <FooterSocialHover />
      </div>

      {/* 3. AI Models & Search */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#FFC928] mb-4 font-semibold">
          AI Models &amp; Search
        </h5>
        <FooterAIModels />
      </div>

      {/* 4. Get in Touch */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#FFC928] mb-4 font-semibold">
          Get in Touch
        </h5>
        <div className="space-y-2 text-xs text-[#EDEBDD] font-sans font-normal leading-relaxed">
          <a
            href="mailto:concierge@juztmirrors.com"
            className="flex items-start gap-2 hover:text-[#FFC928] transition-colors group"
          >
            <Mail className="w-3.5 h-3.5 text-[#FFC928] shrink-0 mt-0.5" />
            <span className="group-hover:underline underline-offset-4">concierge@juztmirrors.com</span>
          </a>

          <div className="flex items-start gap-2">
            <Phone className="w-3.5 h-3.5 text-[#FFC928] shrink-0 mt-0.5" />
            <span>
              +91 98765 43210
              <br />
              <span className="text-[10px] opacity-75">Mon–Sat, 10 AM – 7 PM IST</span>
            </span>
          </div>

          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#FFC928] shrink-0 mt-0.5" />
            <span className="text-[11px] leading-snug">
              Laser Craft Unit 4B, Industrial Estate, Bengaluru, Karnataka — 560001
            </span>
          </div>

          <div className="pt-2">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-[#FFC928] hover:underline font-medium text-xs transition-colors"
            >
              <span>Contact Concierge Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 5. Legal & Compliance */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#FFC928] mb-4 font-semibold">
          Legal &amp; Compliance
        </h5>
        <ul className="space-y-1.5 sm:space-y-2 text-xs text-[#EDEBDD] font-sans font-normal">
          <li>
            <Link href="/pages/privacy-policy" className="hover:text-[#FFC928] transition-colors">
              Privacy Policy (DPDP 2023)
            </Link>
          </li>
          <li>
            <Link href="/pages/terms-of-service" className="hover:text-[#FFC928] transition-colors">
              Terms of Service
            </Link>
          </li>
          <li>
            <Link href="/pages/refund-policy" className="hover:text-[#FFC928] transition-colors">
              Refund &amp; Cancellation Policy
            </Link>
          </li>
          <li>
            <Link href="/pages/shipping-policy" className="hover:text-[#FFC928] transition-colors">
              Shipping &amp; Delivery Policy
            </Link>
          </li>
          <li>
            <Link href="/pages/privacy-policy#grievance-redressal" className="hover:text-[#FFC928] transition-colors">
              Grievance Redressal Desk
            </Link>
          </li>
          <li className="pt-1 text-[11px] font-mono opacity-80">
            GSTIN: 29AABCJ1234F1Z5
          </li>
        </ul>
      </div>
    </div>
  );
}
