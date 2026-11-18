import React from "react";
import { Mail, MessageSquare, MapPin, Truck, ShieldCheck, Sparkles, Scale, ArrowUpRight } from "lucide-react";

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
      icon: Sparkles,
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
      className="mt-14 p-6 sm:p-10 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/[0.1] text-white shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]"
    >
      <div className="max-w-3xl">
        {/* Badge & Heading */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] text-[#FFC928] border border-[#FFC928]/40 text-[11px] font-mono tracking-wider uppercase mb-3 font-semibold backdrop-blur-md">
          <span>Customer Concierge Desk</span>
        </div>

        <h3
          id="policy-contact-heading"
          className="text-2xl sm:text-3xl font-serif font-normal text-white tracking-tight mb-2"
        >
          Need help?
        </h3>

        <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans mb-8">
          Have questions regarding this policy, custom optical acrylic tolerances, or an active consignment? Our concierge artisans and legal compliance team in Bengaluru are here to provide direct, dedicated support.
        </p>

        {/* Support Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.title}
                className="p-4 rounded-xl bg-white/[0.03] border border-white/10 shadow-xs space-y-1.5 backdrop-blur-md"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Icon className="w-4 h-4 text-[#FFC928] shrink-0" />
                  <span>{cat.title}</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  {cat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Verified Channels Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-white/10 text-xs">
          <a
            href="mailto:concierge@juztmirrors.com"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#FFC928]/50 hover:bg-white/[0.06] transition-all group backdrop-blur-md"
          >
            <Mail className="w-4 h-4 text-[#FFC928] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-white flex items-center gap-1 group-hover:text-[#FFC928] transition-colors">
                <span>Email Concierge</span>
                <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
              </div>
              <div className="text-[11px] text-neutral-400 truncate">concierge@juztmirrors.com</div>
              <div className="text-[10px] text-[#FFC928] mt-0.5 font-medium">SLA: Under 24 hours</div>
            </div>
          </a>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <MessageSquare className="w-4 h-4 text-[#FFC928] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-white">Studio WhatsApp</div>
              <div className="text-[11px] text-neutral-400">+91 98765 43210</div>
              <div className="text-[10px] text-neutral-500 mt-0.5">Mon–Sat, 10 AM – 7 PM IST</div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <MapPin className="w-4 h-4 text-[#FFC928] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-white">Registered Studio</div>
              <div className="text-[11px] text-neutral-400 leading-snug">Unit 4B, Industrial Estate</div>
              <div className="text-[10px] text-neutral-500 mt-0.5">Bengaluru, Karnataka 560001</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
