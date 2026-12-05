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
              Convex Mirrors
            </Link>
          </li>
          <li>
            <Link href="/collections/on-repeat-artist-edition" className="hover:text-[#FFC928] transition-colors">
              Artist Edition
            </Link>
          </li>
          <li>
            <Link href="/collections/the-custom-edit" className="hover:text-[#FFC928] transition-colors">
              Custom Mirrors
            </Link>
          </li>
          <li>
            <Link href="/collections/beverage-silhouettes" className="hover:text-[#FFC928] transition-colors">
              Diet Coke Mirror
            </Link>
          </li>
          <li>
            <Link href="/#faq" className="hover:text-[#FFC928] transition-colors">
              Mounting Guide &amp; FAQs
            </Link>
          </li>
          <li>
            <Link href="/contact" className="hover:text-[#FFC928] transition-colors">
              Custom Commissions &amp; Studio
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
            href="mailto:juztmirrors@gmail.com?subject=Custom%20Mirror%20Enquiry&body=Hi%20JuztMirrors%20Team%2C%0A%0AI%20would%20like%20to%20enquire%20about%20a%20mirror.%0A%0A-%20Mirror%20Type%3A%20%0A-%20Size%20%2F%20Shape%3A%20%0A-%20Phone%20Number%3A%20%0A%0AThank%20you!"
            className="flex items-start gap-2 hover:text-[#FFC928] transition-colors group"
          >
            <Mail className="w-3.5 h-3.5 text-[#FFC928] shrink-0 mt-0.5" />
            <span className="group-hover:underline underline-offset-4">juztmirrors@gmail.com</span>
          </a>

          <div className="flex items-start gap-2">
            <Phone className="w-3.5 h-3.5 text-[#FFC928] shrink-0 mt-0.5" />
            <span>
              +91 94425 63731 / +91 95666 85399
              <br />
              <span className="text-[10px] opacity-75">Mon–Sat, 10 AM – 7 PM IST</span>
            </span>
          </div>

          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#FFC928] shrink-0 mt-0.5" />
            <span className="text-[11px] leading-snug">
              EA Chambers, Express Avenue, 49 &amp; 50 L, Whites Rd, Express Estate, Royapettah, Chennai – 600014, Tamil Nadu, India
            </span>
          </div>

          <div className="pt-2 flex flex-col gap-1.5">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-[#FFC928] hover:underline font-medium text-xs transition-colors"
            >
              <span>Contact Concierge Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href="/brochure/juztmirrors-brochure.pdf"
              download
              className="inline-flex items-center gap-1.5 text-[#EDEBDD]/85 hover:text-[#FFC928] hover:underline font-medium text-xs transition-colors"
            >
              <span>Download Studio Brochure (PDF)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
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
        </ul>
      </div>
    </div>
  );
}
