import { pageMetadata } from "@/lib/seo/pages";
import { Metadata } from "next";
import { PolicyLayout as LegalPageLayout, TocItem } from "@/components/policies/PolicyLayout";

export const metadata: Metadata = pageMetadata("/pages/terms-of-service");

const TOC: TocItem[] = [
  { id: "introduction", title: "1. Agreement & Eligibility" },
  { id: "using-the-store", title: "2. Using the Store" },
  { id: "products-orders", title: "3. Products, Pricing & Orders" },
  { id: "payments-cancellations", title: "4. Payments & Cancellations" },
  { id: "ip-commissions", title: "5. Intellectual Property & Custom Commissions" },
  { id: "liability", title: "6. Warranties, Liability & Third Parties" },
  { id: "governing-law", title: "7. Governing Law & Grievance Officer" },
];

const H2 = "text-xl sm:text-2xl font-serif font-normal text-[#1B1717] border-b border-[#C9C4B5]/60 pb-2";
const CODE = "bg-[#EDEBDD] text-[#810100] px-1.5 py-0.5 rounded-xs";
const LINK = "text-[#810100] font-medium underline underline-offset-4 hover:text-[#630000]";

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      title="Terms of service"
      subtitle="The terms that apply when you browse, order or commission a mirror from JuztMirrors, including payments, custom orders and returns."
      effectiveDate="November 1, 2026"
      lastUpdated="November 8, 2026"
      toc={TOC}
    >
      <div className="space-y-10 text-[#1B1717] leading-relaxed text-sm sm:text-base font-sans">
        {/* 1 */}
        <section id="introduction" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>1. Agreement & Eligibility</h2>
          <p>
            These Terms of Service (&ldquo;Terms&rdquo;) form a binding electronic contract between you and <strong>JuztMirrors</strong> ([Operating Entity: JuztMirrors E-Commerce Private Limited / Proprietary Firm]). They govern your use of <code className={CODE}>juztmirrors.in</code>, our Shopify-powered store and our custom mirror commissions. By browsing or buying from us, you accept these Terms together with our{" "}
            <a href="/pages/privacy-policy" className={LINK}>Privacy Policy</a>,{" "}
            <a href="/pages/refund-policy" className={LINK}>Refund, Return & Cancellation Policy</a> and{" "}
            <a href="/pages/shipping-policy" className={LINK}>Shipping & Delivery Policy</a>. If you don&apos;t accept them, please stop using the site.
          </p>
          <p>
            You confirm that you are at least <strong>18 years old</strong> and able to enter a contract under the <strong>Indian Contract Act, 1872</strong>. If you are under 18, you may use the store only with a parent or guardian who agrees to these Terms. We can close your session, cancel open orders or refuse service if we find that you are not able to contract under Indian law.
          </p>
          <p className="text-xs text-[#5D5552]">
            These Terms are an electronic record, so no signature is needed. They are published under Rule 3(1) of the IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 and the Consumer Protection (E-Commerce) Rules, 2020.
          </p>
        </section>

        {/* 2 */}
        <section id="using-the-store" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>2. Using the Store</h2>
          <p>
            You agree not to use our store or products for anything unlawful, including infringing intellectual property or breaking cyber laws. You must not try to hack, scrape or overload the site, spread malware, or submit false orders, chargebacks or unboxing claims. We can stop access and take legal action if these rules are broken under the Information Technology Act, 2000.
          </p>
          <p>
            If you create an account or give customer details, keep your login private and tell <code className={CODE}>juztmirrors@gmail.com</code> straight away about any unauthorised use. You are responsible for activity under your details.
          </p>
        </section>

        {/* 3 */}
        <section id="products-orders" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>3. Products, Pricing & Orders</h2>
          <p>
            Our mirrors are made from lightweight, shatterproof, laser-cut optical acrylic, including wide-angle convex mirrors. Please note the following before you buy:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Flex and curve:</strong> acrylic is up to 17 times more impact-resistant than glass, but it is more flexible. Mount it flat against a flat wall. An uneven wall or uneven screws will bend the reflection, and this is not a defect.
            </li>
            <li>
              <strong>Convex mirrors:</strong> our convex mirrors are curved on purpose for a wide view, so objects look smaller and further away, with fish-eye edges. This effect is part of the design and isn&apos;t grounds for a defect return.
            </li>
            <li>
              <strong>Colour and film:</strong> we show colours and finishes as accurately as we can, but room light and your screen will change how they look. Each acrylic mirror has a protective film, which must be peeled off after mounting.
            </li>
            <li>
              <strong>Limited batches:</strong> many designs are limited drops, and we can&apos;t guarantee that a design stays in stock. We may limit quantities per customer, household or PIN code to prevent resale and hoarding.
            </li>
          </ul>
          <p>
            Prices are in <strong>Indian rupees (₹)</strong> and include GST under the CGST, SGST or IGST Acts, unless stated otherwise. We may change prices because of material or freight costs, but that won&apos;t affect orders we have already confirmed.
          </p>
          <p>
            If a product is listed at a wrong price or with wrong details because of a typing or system error, we can decline or cancel the order, even after payment. If your payment was taken, we refund it in full to your original payment method within 5–7 business days.
          </p>
          <p>
            An order confirmation email or SMS is not final acceptance. We can refuse or cancel an order for reasons such as suspected fraud, an unserviceable PIN code, a stock or pricing error, or a custom design that infringes IP or is unlawful. If your delivery address is incomplete or wrong, or a parcel is returned to us after repeated attempts or refusals, re-shipping costs of <strong>₹250–₹500</strong> apply before we send it again.
          </p>
        </section>

        {/* 4 */}
        <section id="payments-cancellations" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>4. Payments & Cancellations</h2>
          <p>
            Payments are processed by RBI-licensed providers, mainly <strong>Razorpay</strong> and <strong>Shopify Payments</strong>. You can pay by UPI (Google Pay, PhonePe, Paytm, BHIM and bank UPI apps), by Indian debit or credit card (Visa, Mastercard, RuPay, American Express) with two-factor authentication, or by selected net banking. We never see or store your card numbers, CVVs or banking passwords. If money is debited but no order is created, the bank usually reverses it within 3 to 7 business banking days.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-[#C9C4B5]/70 bg-[#EDEBDD]/60 space-y-2">
              <span className="font-semibold block text-xs uppercase tracking-wider">Standard orders</span>
              <p className="text-xs text-[#5D5552]">
                You can cancel within <strong>2 hours</strong> of ordering by emailing <code className={CODE}>juztmirrors@gmail.com</code>. Once the order enters cutting, inspection or packing, it can&apos;t be cancelled.
              </p>
            </div>
            <div className="p-4 rounded-xl border border-[#C9C4B5]/70 bg-[#EDEBDD]/60 space-y-2">
              <span className="font-semibold block text-xs uppercase tracking-wider">Custom commissions</span>
              <p className="text-xs text-[#5D5552]">
                Custom orders start CAD modelling and laser cutting once you approve the digital proof. After fabrication starts, they can&apos;t be cancelled, changed or refunded.
              </p>
            </div>
          </div>
          <p>
            For returns and replacements, see our{" "}
            <a href="/pages/refund-policy" className={LINK}>Refund, Return & Cancellation Policy</a>.
          </p>
        </section>

        {/* 5 */}
        <section id="ip-commissions" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>5. Intellectual Property & Custom Commissions</h2>
          <p>
            Everything on this store, including designs, silhouettes, photos, copy, logos, video and code, belongs to <strong>JuztMirrors</strong> and is protected by the Indian Copyright Act, 1957 and the Trade Marks Act, 1999. You can use the store to shop for yourself. You can&apos;t copy, resell or commercially use our designs, vectors or visuals without our written permission.
          </p>
          <p>
            If you send artwork, logos, text, lyrics or vector files for a custom mirror, you confirm that you own them or have permission to use them. You agree to protect us from any claim or cost that comes from making the design. We can refuse any commission that is defamatory, hateful, obscene, infringing or unlawful.
          </p>
          <p>
            If you send reviews, room photos or unboxing videos, you give us a free, worldwide, non-exclusive licence to use them on our site, social media and marketing. You confirm that they don&apos;t infringe anyone&apos;s rights.
          </p>
        </section>

        {/* 6 */}
        <section id="liability" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>6. Warranties, Liability & Third Parties</h2>
          <p>
            Apart from our <strong>100% Transit Damage Guarantee</strong>, products and services are provided as they are, without other warranties. Our mirrors are hand-finished, so small differences of up to ±2 mm, fine edge marks or slight backing tint variations are normal and are not defects.
          </p>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-amber-900">
            <strong>Liability cap:</strong> to the extent Indian law allows, JuztMirrors is not liable for indirect or consequential losses, such as lost profit, wall repair costs or damage from improper mounting. Our total liability for any order is limited to the price you paid for that product.
          </div>
          <p>
            You agree to protect JuztMirrors from claims that arise from your breach of these Terms, from breaking the law, or from your negligent use of the store.
          </p>
          <p>
            Some optional tools and links, such as courier tracking, Instagram and payment pages, are run by other companies. We don&apos;t control them and aren&apos;t responsible for their content.
          </p>
        </section>

        {/* 7 */}
        <section id="governing-law" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>7. Governing Law & Grievance Officer</h2>
          <p>
            These Terms, our policies and any related agreements are governed by the <strong>laws of India</strong>. Disputes go to the courts in <strong>Chennai, Tamil Nadu</strong>. If any part of these Terms is found unenforceable, the rest still applies. Our not enforcing a right at one time doesn&apos;t give it up.
          </p>
          <p>
            We may end your access if you break these Terms. Obligations that have already arisen survive termination.
          </p>
          <div className="p-6 rounded-xl border-2 border-[#810100]/40 bg-[#EDEBDD] space-y-2 text-xs sm:text-sm shadow-xs">
            <p><strong className="text-[#1B1717]">Grievance Officer:</strong> Head of Consumer Protection & Grievance Redressal, JuztMirrors E-Commerce Private Limited</p>
            <p><strong className="text-[#1B1717]">Address:</strong> EA Chambers, 7th Floor, Express Avenue Chamber 2 (No. 49/50L), Whites Road, Express Estate, Royapettah, Chennai, Tamil Nadu 600014</p>
            <p><strong className="text-[#1B1717]">Email:</strong> <code className="bg-[#F5F3E9] text-[#810100] px-1.5 py-0.5 rounded-xs font-mono">juztmirrors@gmail.com</code></p>
            <p><strong className="text-[#1B1717]">WhatsApp:</strong> +91 94425 63731 / +91 95666 85399 (Mon–Sat, 10:00 AM – 7:00 PM IST)</p>
            <p><strong className="text-[#1B1717]">Response time:</strong> acknowledgement within <strong className="text-[#810100]">48 hours</strong>, resolution within <strong className="text-[#810100]">30 days</strong>.</p>
          </div>
          <p className="text-xs text-[#5D5552]">
            For order updates or mounting help, contact our concierge at <code className={CODE}>juztmirrors@gmail.com</code>.
          </p>
        </section>
      </div>
      <section className="space-y-3">
        <h2 className={H2}>Ordering from JuztMirrors</h2>
        <p>Ask us about sizes, personalisation or an existing order before making a purchase decision. <a href="/contact" className="underline">Contact JuztMirrors</a></p>
      </section>
    </LegalPageLayout>
  );
}
