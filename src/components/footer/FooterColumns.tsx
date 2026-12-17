import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { FooterSocialHover } from "./FooterSocialHover";

export function FooterColumns() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 py-6 sm:py-8">
      {/* 1. Site Index */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#C9C4B5] mb-4 font-semibold">
          Site Index
        </h5>
        <ul className="space-y-1.5 sm:space-y-2 text-xs text-[#EDEBDD]/90 font-sans font-normal">
          <li>
            <Link href="/collections/all" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              All Mirrors
            </Link>
          </li>
          <li>
            <Link href="/collections/convex-selfie" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Convex Mirrors
            </Link>
          </li>
          <li>
            <Link href="/collections/on-repeat-artist-edition" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Artist Edition
            </Link>
          </li>
          <li>
            <Link href="/collections/the-custom-edit" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Custom Mirrors
            </Link>
          </li>
          <li>
            <Link href="/collections/beverage-silhouettes" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Diet Coke Mirror
            </Link>
          </li>
          <li>
            <Link href="/blogs" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              The Mirror Post (Blogs)
            </Link>
          </li>
          <li>
            <Link href="/#faq" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Mounting Guide &amp; FAQs
            </Link>
          </li>
          <li>
            <Link href="/contact" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Custom Quotes &amp; Studio
            </Link>
          </li>
        </ul>
      </div>

      {/* 2. Social Networks */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#C9C4B5] mb-4 font-semibold">
          Social
        </h5>
        <FooterSocialHover />
      </div>

      {/* 3. Get in Touch */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#C9C4B5] mb-4 font-semibold">
          Get in Touch
        </h5>
        <div className="space-y-2.5 text-xs text-[#EDEBDD]/90 font-sans font-normal leading-relaxed">
          <a
            href="mailto:juztmirrors@gmail.com?subject=Custom%20Mirror%20Enquiry&body=Hi%20JuztMirrors%20Team%2C%0A%0AI%20would%20like%20to%20enquire%20about%20a%20mirror.%0A%0A-%20Mirror%20Type%3A%20%0A-%20Size%20%2F%20Shape%3A%20%0A-%20Phone%20Number%3A%20%0A%0AThank%20you!"
            className="flex items-start gap-2 hover:text-[#EDEBDD] transition-colors group"
          >
            <Mail className="w-3.5 h-3.5 text-[#C9C4B5] shrink-0 mt-0.5" />
            <span className="group-hover:underline underline-offset-4">juztmirrors@gmail.com</span>
          </a>

          <div className="flex items-start gap-2">
            <Phone className="w-3.5 h-3.5 text-[#C9C4B5] shrink-0 mt-0.5" />
            <span>
              +91 94425 63731 / +91 95666 85399
              <br />
              <span className="text-[11px] text-[#EDEBDD]/65">Mon–Sat, 10 AM – 7 PM IST</span>
            </span>
          </div>

          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#C9C4B5] shrink-0 mt-0.5" />
            <span className="text-[11px] leading-snug text-[#EDEBDD]/80">
              EA Chambers, 7th Floor, Express Avenue Chamber 2 (No. 49/50L), Whites Road, Express Estate, Royapettah, Chennai, Tamil Nadu 600014
            </span>
          </div>

          <div className="pt-1">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-[#EDEBDD] underline underline-offset-4 hover:text-[#C9C4B5] font-medium text-xs transition-colors"
            >
              <span>Request a Custom Quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Legal & Compliance */}
      <div>
        <h5 className="font-sans text-xs uppercase tracking-widest text-[#C9C4B5] mb-4 font-semibold">
          Policies
        </h5>
        <ul className="space-y-1.5 sm:space-y-2 text-xs text-[#EDEBDD]/90 font-sans font-normal">
          <li>
            <Link href="/pages/privacy-policy" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Privacy Policy (DPDP 2023)
            </Link>
          </li>
          <li>
            <Link href="/pages/terms-of-service" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Terms of Service
            </Link>
          </li>
          <li>
            <Link href="/pages/refund-policy" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Refund &amp; Cancellation Policy
            </Link>
          </li>
          <li>
            <Link href="/pages/shipping-policy" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Shipping &amp; Delivery Policy
            </Link>
          </li>
          <li>
            <Link href="/pages/privacy-policy#grievance-redressal" className="hover:text-[#EDEBDD] hover:underline underline-offset-4 transition-colors">
              Grievance Redressal
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
