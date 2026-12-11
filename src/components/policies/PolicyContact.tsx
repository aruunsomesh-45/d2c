import React from "react";
import { Mail, MessageSquare, MapPin, Truck, ShieldCheck, Scale, ArrowUpRight, Compass } from "lucide-react";

export function PolicyContact() {
  const categories = [
    {
      title: "Order Tracking & Delivery",
      description: "Inquire regarding live airway bills, remote PIN code coverage, or Pan-India freight dispatch.",
      icon: Truck,
    },
    {
      title: "100% Free Transit Guarantee",
      description: "Report unboxing transit cracks within 48 hours for immediate 24-hour studio remake dispatch.",
      icon: ShieldCheck,
    },
    {
      title: "Bespoke Mirror Commissions",
      description: "Consult with studio artisans regarding custom CAD silhouettes, dimensions, or wall mount specs.",
      icon: Compass,
    },
    {
      title: "Statutory Consumer Redressal",
      description: "Formal inquiries directed to the appointed Grievance Officer under E-Commerce Rules, 2020.",
      icon: Scale,
    },
  ];

  return (
    <section
      aria-labelledby="policy-contact-heading"
      className="mt-14 p-6 sm:p-10 rounded-2xl bg-[#EDEBDD] border border-[#C9C4B5]/80 text-[#1B1717] shadow-xs font-sans"
    >
      <div className="max-w-3xl">
        <h3
          id="policy-contact-heading"
          className="text-2xl sm:text-3xl font-serif font-normal text-[#1B1717] tracking-tight mb-2"
        >
          Need help?
        </h3>

        <p className="text-xs sm:text-sm text-[#5D5552] leading-relaxed font-sans mb-8">
          Have questions regarding this policy, custom optical acrylic tolerances, or an active consignment? Our concierge artisans and legal compliance team in Bengaluru are here to provide direct, dedicated support.
        </p>

        {/* Support Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.title}
                className="p-4 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5]/60 shadow-xs space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1B1717]">
                  <Icon className="w-4 h-4 text-[#810100] shrink-0" />
                  <span>{cat.title}</span>
                </div>
                <p className="text-[11px] text-[#5D5552] leading-relaxed">
                  {cat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Verified Channels Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-[#C9C4B5]/60 text-xs">
          <a
            href="mailto:juztmirrors@gmail.com"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5]/60 hover:border-[#810100]/50 hover:bg-[#EDEBDD] transition-all group"
          >
            <Mail className="w-4 h-4 text-[#810100] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-[#1B1717] flex items-center gap-1 group-hover:text-[#810100] transition-colors">
                <span>Email Concierge</span>
                <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
              </div>
              <div className="text-[11px] text-[#5D5552] truncate">juztmirrors@gmail.com</div>
              <div className="text-[10px] text-[#810100] mt-0.5 font-medium">SLA: Under 24 hours</div>
            </div>
          </a>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5]/60">
            <MessageSquare className="w-4 h-4 text-[#810100] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-[#1B1717]">Studio WhatsApp</div>
              <div className="text-[11px] text-[#5D5552]">+91 94425 63731 / +91 95666 85399</div>
              <div className="text-[10px] text-[#5D5552] mt-0.5">Mon–Sat, 10 AM – 7 PM IST</div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F5F3E9] border border-[#C9C4B5]/60">
            <MapPin className="w-4 h-4 text-[#810100] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-[#1B1717]">Registered Studio</div>
              <div className="text-[11px] text-[#5D5552] leading-snug">EA Chambers, 7th Floor, Express Avenue Chamber 2 (No. 49/50L), Whites Road</div>
              <div className="text-[10px] text-[#5D5552] mt-0.5">Express Estate, Royapettah, Chennai, Tamil Nadu 600014</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
