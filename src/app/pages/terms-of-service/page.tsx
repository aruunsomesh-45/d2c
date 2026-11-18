import { Metadata } from "next";
import { LegalPageLayout, TocItem } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Terms of Service — JuztMirrors",
  description:
    "Official Terms of Service governing the use of the JuztMirrors digital storefront, custom acrylic mirror commissions, Shopify checkout, and customer transactions in India under Indian law.",
  alternates: {
    canonical: "/pages/terms-of-service",
  },
};

const TOC: TocItem[] = [
  { id: "introduction", title: "1. Introduction & Acceptance of Terms" },
  { id: "eligibility", title: "2. Eligibility & Capacity (Indian Contract Act, 1872)" },
  { id: "online-store-terms", title: "3. Online Store Terms & Account Responsibilities" },
  { id: "optical-mirror-representations", title: "4. Optical Acrylic & Convex Mirror Characteristics" },
  { id: "availability-drops", title: "5. Production Batches, Limited Drops & Availability" },
  { id: "pricing-taxes", title: "6. Pricing, GST Invoicing & Typographical Errors" },
  { id: "order-acceptance", title: "7. Order Placement, Verification & Merchant Rights" },
  { id: "payment-processing", title: "8. Payment Processing (Shopify & Razorpay)" },
  { id: "cancellation-policy", title: "9. Order Cancellation by Customer & Merchant" },
  { id: "intellectual-property", title: "10. Intellectual Property Rights & Trademarks" },
  { id: "custom-orders-ip", title: "11. Custom Mirror Commissions & User IP Indemnity" },
  { id: "billing-accuracy", title: "12. Accuracy of Billing & Shipping Information" },
  { id: "third-party-tools", title: "13. Optional Third-Party Tools & Extensions" },
  { id: "external-links", title: "14. Third-Party Links & External Platforms" },
  { id: "user-submissions", title: "15. User Reviews, Testimonials & Feedback Submissions" },
  { id: "prohibited-uses", title: "16. Prohibited Activities & Platform Misuse" },
  { id: "disclaimer-warranties", title: "17. Disclaimer of Warranties & Craft Tolerances" },
  { id: "limitation-liability", title: "18. Limitation of Liability & Maximum Monetary Cap" },
  { id: "indemnification", title: "19. Customer Indemnification" },
  { id: "severability", title: "20. Severability of Provisions" },
  { id: "termination", title: "21. Termination of Access & Survival of Clauses" },
  { id: "entire-agreement", title: "22. Entire Agreement & Non-Waiver" },
  { id: "governing-law", title: "23. Governing Law & Jurisdiction (Bengaluru, India)" },
  { id: "grievance-redressal", title: "24. Grievance Officer & Statutory Compliance" },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      subtitle="The contractual agreement, operational terms, and legal rights governing your use of the JuztMirrors digital storefront, custom mirror studio orders, and payment transactions."
      effectiveDate="November 1, 2026"
      lastUpdated="November 8, 2026"
      toc={TOC}
    >
      <div className="space-y-10 text-neutral-800 leading-relaxed text-sm sm:text-base">
        {/* Section 1 */}
        <section id="introduction" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            1. Introduction & Acceptance of Terms
          </h2>
          <p>
            These Terms of Service (&ldquo;Terms&rdquo;) constitute a legally binding electronic contract entered into between you (the &ldquo;Customer&rdquo;, &ldquo;User&rdquo;, or &ldquo;you&rdquo;) and <strong>JuztMirrors</strong> ([Operating Entity: JuztMirrors E-Commerce Private Limited / Proprietary Firm], &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;), governing your access to and use of <code>juztmirrors.com</code> (the &ldquo;Storefront&rdquo;), including all associated subdomains, Shopify commerce backends, APIs, mobile interfaces, and studio commission services.
          </p>
          <p>
            By accessing, browsing, interacting with, or purchasing any aesthetic mirror or bespoke commission from this website, you unconditionally agree to be bound by these Terms, together with our{" "}
            <a href="/pages/privacy-policy" className="text-neutral-950 font-medium underline underline-offset-4 hover:text-amber-700">
              Privacy Policy
            </a>
            ,{" "}
            <a href="/pages/refund-policy" className="text-neutral-950 font-medium underline underline-offset-4 hover:text-amber-700">
              Refund, Return & Cancellation Policy
            </a>
            , and{" "}
            <a href="/pages/shipping-policy" className="text-neutral-950 font-medium underline underline-offset-4 hover:text-amber-700">
              Shipping & Delivery Policy
            </a>
            . If you do not accept these Terms in their entirety, you must discontinue using our storefront immediately.
          </p>
          <div className="p-4 rounded-xl bg-neutral-100 border border-neutral-300 text-xs sm:text-sm text-neutral-800 space-y-1">
            <span className="font-semibold block uppercase tracking-wider text-[11px] text-neutral-900">
              Electronic Record Notice
            </span>
            <p>
              This document is an electronic record generated by a computer system and does not require physical or digital signatures. It is published in accordance with the provisions of Rule 3(1) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 and the Consumer Protection (E-Commerce) Rules, 2020.
            </p>
          </div>
        </section>

        {/* Section 2 */}
        <section id="eligibility" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            2. Eligibility & Capacity (Indian Contract Act, 1872)
          </h2>
          <p>
            By agreeing to these Terms, you represent and warrant that you are at least 18 years of age and possess the legal capacity to enter into a valid, enforceable contract under the <strong>Indian Contract Act, 1872</strong>.
          </p>
          <p>
            If you are under 18 years of age (a minor), you may only access the storefront and conduct transactions under the supervision and with the express consent of a parent or legal guardian who agrees to be bound by these Terms. JuztMirrors reserves the right to terminate your session, cancel open orders, and refuse service if it is brought to our attention that you are incompetent to contract under Indian law.
          </p>
        </section>

        {/* Section 3 */}
        <section id="online-store-terms" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            3. Online Store Terms & Account Responsibilities
          </h2>
          <p>
            You agree not to use our products or storefront for any illegal, unauthorized, or infringing purpose. In utilizing our services, you must not violate any applicable Central, State, or Municipal laws, including but not limited to intellectual property regulations and cyber safety laws.
          </p>
          <p>
            If you create an account or provide customer details during checkout, you are responsible for maintaining the confidentiality of your credentials and for restricting access to your personal devices. You accept full responsibility for all activities and orders conducted under your contact credentials. You must notify our studio concierge immediately at <code>concierge@juztmirrors.com</code> of any unauthorized use or security breach.
          </p>
        </section>

        {/* Section 4 */}
        <section id="optical-mirror-representations" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            4. Optical Acrylic & Convex Mirror Characteristics
          </h2>
          <p>
            JuztMirrors specializes in lightweight, shatterproof, laser-crafted optical acrylic and wide-angle convex mirrors designed for contemporary interiors, selfies, and artful display. Please review the following physical characteristics prior to purchasing:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Acrylic Flexibility vs Heavy Glass:</strong> High-grade cast optical acrylic possesses an impact resistance up to seventeen times greater than traditional glass, making it substantially safer for modern residential spaces. However, acrylic is inherently more flexible than rigid silica glass. To maintain a flat, true reflection, the mirror must be mounted flush against a completely flat, planar wall surface. Any wall curvature, plaster irregularities, or uneven screw tension will cause natural optical bending, which does not constitute a product defect.
            </li>
            <li>
              <strong>Convex Mirror Curvature:</strong> Mirrors in our Convex and Selfie collections feature intentional spherical curvature engineered to provide an ultra-wide panoramic field of view. By scientific optical principle, objects in a convex mirror appear smaller and farther away than in a plane mirror, with intentional peripheral fish-eye barrel distortion. This optical effect is a celebrated aesthetic feature and shall not be grounds for defect returns.
            </li>
            <li>
              <strong>Studio Lighting & Screen Renderings:</strong> We have made every effort to display the colors, finishes, and edge tints of our mirrors as accurately as possible. However, the exact reflection hue, ambient tinting, and edge refraction depend upon your room lighting conditions, wall colors, and personal device display color gamut.
            </li>
            <li>
              <strong>Protective Surface Film:</strong> Every acrylic mirror ships with a factory-applied opaque or translucent protective barrier film. The mirror will appear dull, cloudy, or scratched until this film is carefully peeled from the corners post-installation.
            </li>
          </ul>
        </section>

        {/* Section 5 */}
        <section id="availability-drops" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            5. Production Batches, Limited Drops & Availability
          </h2>
          <p>
            Many of our mirrors are crafted in limited studio batches or released as exclusive drops. We do not guarantee continuous, uninterrupted inventory availability for any specific collection or design.
          </p>
          <p>
            We reserve the right, without prior notice, to limit the sales quantities of our products to any individual customer, household, geographic region, or PIN code jurisdiction. We may exercise this right on a case-by-case basis to prevent commercial unauthorized resale, bulk hoarding, or unauthorized redistribution.
          </p>
        </section>

        {/* Section 6 */}
        <section id="pricing-taxes" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            6. Pricing, GST Invoicing & Typographical Errors
          </h2>
          <p>
            All prices listed on our storefront are quoted in <strong>Indian National Rupees (INR / ₹)</strong> and are inclusive of applicable Goods and Services Tax (GST) under the Central Goods and Services Tax Act, 2017 (CGST/SGST/IGST), unless explicitly specified otherwise.
          </p>
          <p>
            Prices for our products are subject to change without prior notice based on raw acrylic material indices, freight surcharges, and production costs. Such adjustments will not affect confirmed orders that have already been acknowledged.
          </p>
          <p>
            In the event that a mirror is mistakenly listed at an incorrect price or with erroneous specifications due to typographical error or automated system glitch:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>JuztMirrors reserves the right to decline or cancel any orders placed for products listed at the incorrect price, regardless of whether the order has been confirmed or your payment has been processed.</li>
            <li>If your payment has already been captured, we will immediately cancel the transaction and issue a 100% full refund to your original payment method within 5–7 business days.</li>
          </ul>
        </section>

        {/* Section 7 */}
        <section id="order-acceptance" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            7. Order Placement, Verification & Merchant Rights
          </h2>
          <p>
            The receipt of an automated electronic order confirmation or SMS does not signify our final acceptance of your order, nor does it constitute an offer to sell. JuztMirrors reserves the absolute right at any time after receiving your order to accept, decline, or impose quantity limits for any legitimate operational reason.
          </p>
          <p>
            Valid reasons for order refusal or cancellation include, without limitation:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Suspected fraudulent activity or unauthorized payment instruments.</li>
            <li>Delivery address located in an unserviceable remote PIN code or regional transit embargo zone.</li>
            <li>Unresolvable pricing or inventory stock discrepancies.</li>
            <li>Custom commission requests that violate third-party intellectual property or contain unlawful content.</li>
          </ul>
        </section>

        {/* Section 8 */}
        <section id="payment-processing" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            8. Payment Processing (Shopify & Razorpay)
          </h2>
          <p>
            We process payments through secure, RBI-licensed payment aggregators and gateways, primarily <strong>Razorpay</strong> and <strong>Shopify Payments</strong>. Accepted payment instruments include:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Unified Payments Interface (UPI via Google Pay, PhonePe, Paytm, BHIM, and bank UPI apps).</li>
            <li>Domestic Indian Debit and Credit Cards (Visa, Mastercard, RuPay, American Express) with mandatory Two-Factor Authentication (RBI OTP/3D Secure).</li>
            <li>Select Net Banking portals across major scheduled Indian banks.</li>
          </ul>
          <p>
            JuztMirrors does not directly collect, process, or store raw credit or debit card numbers, CVVs, or bank net-banking passwords. In the event of a failed debit or duplicate charge where funds have left your account without an order generation, banking network reconciliation typically settles the reversal within 3 to 7 business banking days.
          </p>
        </section>

        {/* Section 9 */}
        <section id="cancellation-policy" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            9. Order Cancellation by Customer & Merchant
          </h2>
          <p>
            Our order cancellation terms are structured according to production staging:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2">
              <span className="font-semibold text-neutral-900 block text-xs uppercase tracking-wider">
                Standard Catalog Orders
              </span>
              <p className="text-xs text-neutral-600">
                You may request cancellation within <strong>2 hours</strong> of placing the order by writing to <code>concierge@juztmirrors.com</code>. Once an order enters our laser cutting, quality inspection, or packaging queue, cancellations cannot be processed.
              </p>
            </div>
            <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2">
              <span className="font-semibold text-neutral-900 block text-xs uppercase tracking-wider">
                Custom Mirror Commissions
              </span>
              <p className="text-xs text-neutral-600">
                Custom orders enter personalized CAD modeling and laser cutting immediately upon digital proof approval. Because these products are bespoke, cancellations, modifications, or refunds are strictly not permitted once fabrication commences.
              </p>
            </div>
          </div>
          <p>
            For comprehensive details on return eligibility and replacement procedures, please refer to our dedicated{" "}
            <a href="/pages/refund-policy" className="text-neutral-950 font-medium underline underline-offset-4 hover:text-amber-700">
              Refund, Return & Cancellation Policy
            </a>
            .
          </p>
        </section>

        {/* Section 10 */}
        <section id="intellectual-property" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            10. Intellectual Property Rights & Trademarks
          </h2>
          <p>
            All content, designs, silhouettes, graphic elements, typography arrangements, product photography, editorial copy, video assets, UI code, brand slogans, and logos on this storefront are the exclusive intellectual property of <strong>JuztMirrors</strong> and are protected under the <strong>Indian Copyright Act, 1957</strong>, the <strong>Trade Marks Act, 1999</strong>, and international intellectual property conventions.
          </p>
          <p>
            You are granted a limited, non-exclusive, revocable license to access the storefront for personal, non-commercial shopping purposes. You may not reproduce, copy, duplicate, reverse-engineer, sell, resell, or commercially exploit any mirror silhouette, digital vector pattern, or visual element without our express written consent.
          </p>
        </section>

        {/* Section 11 */}
        <section id="custom-orders-ip" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            11. Custom Mirror Commissions & User IP Indemnity
          </h2>
          <p>
            When you submit artwork, brand logos, typography, lyrics, quotes, or bespoke silhouette vectors for personalized mirror fabrication:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>You warrant and represent that you are the sole owner of the submitted intellectual property or hold valid, lawful authorization or licensing from the copyright/trademark holder.</li>
            <li>You agree to defend, indemnify, and hold harmless JuztMirrors, its artisans, directors, and affiliates against any and all claims, copyright infringement lawsuits, trademark disputes, damages, and legal expenses arising from manufacturing the submitted custom design.</li>
            <li>We reserve the right to decline any custom commission that contains defamatory, hateful, obscene, infringing, or unlawful content.</li>
          </ul>
        </section>

        {/* Section 12 */}
        <section id="billing-accuracy" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            12. Accuracy of Billing & Shipping Information
          </h2>
          <p>
            You agree to provide current, complete, and accurate purchase, billing, and shipping details for all transactions executed on our storefront. Because mirrors are high-care fragile parcels, providing an incorrect PIN code, missing apartment/flat number, or invalid 10-digit mobile number may result in delivery delays, misrouting, or Return-to-Origin (RTO).
          </p>
          <p>
            In cases where an order is returned to our Bengaluru studio due to customer-provided address inaccuracies or consecutive delivery refusals, re-shipping charges of ₹250–₹500 will apply prior to dispatching the consignment again.
          </p>
        </section>

        {/* Section 13 */}
        <section id="third-party-tools" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            13. Optional Third-Party Tools & Extensions
          </h2>
          <p>
            We may provide you with access to third-party tools, calculators, wall-preview widgets, or social sharing extensions over which we neither monitor nor have any direct input.
          </p>
          <p>
            You acknowledge and agree that we provide access to such tools &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without any warranties, representations, or conditions of any kind. Any use by you of optional tools offered through the storefront is entirely at your own discretion and risk.
          </p>
        </section>

        {/* Section 14 */}
        <section id="external-links" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            14. Third-Party Links & External Platforms
          </h2>
          <p>
            Certain content, products, and services available via our storefront may include materials from third parties. Third-party hyperlinks on this site (e.g., courier tracking portals like Shiprocket or Bluedart, Instagram feeds, or payment gateways) may direct you to external websites that are not affiliated with us.
          </p>
          <p>
            We are not responsible for examining or evaluating the content or accuracy of third-party platforms, and we do not warrant and will not have any liability or responsibility for any third-party materials, websites, or products.
          </p>
        </section>

        {/* Section 15 */}
        <section id="user-submissions" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            15. User Reviews, Testimonials & Feedback Submissions
          </h2>
          <p>
            If, at our request or voluntarily, you send creative ideas, unboxing videos, room photos, reviews, or testimonials (collectively, &ldquo;Submissions&rdquo;), you grant JuztMirrors a perpetual, royalty-free, worldwide, non-exclusive license to edit, publish, distribute, and display such content across our storefront, social media channels, and marketing collateral.
          </p>
          <p>
            You agree that your submissions will not violate any right of any third party, including copyright, trademark, privacy, or personal rights. You are solely responsible for the authenticity and legality of any comments or photos you submit.
          </p>
        </section>

        {/* Section 16 */}
        <section id="prohibited-uses" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            16. Prohibited Activities & Platform Misuse
          </h2>
          <p>
            In addition to other prohibitions set forth in these Terms, you are strictly prohibited from using the site or its content:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>For any unlawful purpose, or to solicit others to perform or participate in unlawful acts under Indian law.</li>
            <li>To infringe upon or violate our intellectual property rights or the intellectual property rights of others.</li>
            <li>To transmit any worms, viruses, malware, keyloggers, or destructive code targeting our Next.js frontend or Shopify API layer.</li>
            <li>To harvest, scrape, spider, or crawl customer information or mirror catalog assets using automated extraction scripts.</li>
            <li>To submit false, misleading, or deceptive order information, chargeback claims, or unboxing allegations.</li>
            <li>To interfere with or circumvent the security features of the storefront or any related network.</li>
          </ul>
          <p>
            We reserve the right to immediately terminate your access to the service and seek civil and criminal remedies under the Information Technology Act, 2000 for violations of this section.
          </p>
        </section>

        {/* Section 17 */}
        <section id="disclaimer-warranties" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            17. Disclaimer of Warranties & Craft Tolerances
          </h2>
          <p>
            Except as expressly provided under our <strong>100% Transit Damage Guarantee</strong>, all products and services delivered to you through the storefront are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; for your personal use, without any representation, warranties, or conditions of any kind, either express or implied, including all implied warranties of merchantability, fitness for a particular purpose, durability, and non-infringement.
          </p>
          <p>
            <strong>Handmade & Laser Craft Tolerances:</strong> Because our mirrors are individually laser-profiled, hand-polished, and hand-finished in our studio, slight dimensional variances of up to &plusmn;2 mm, microscopic edge laser micro-striations, or minor variations in backing tint fall within standard artisanal production tolerances and do not constitute manufacturing defects.
          </p>
        </section>

        {/* Section 18 */}
        <section id="limitation-liability" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            18. Limitation of Liability & Maximum Monetary Cap
          </h2>
          <p>
            In no case shall <strong>JuztMirrors</strong>, our directors, officers, employees, affiliates, agents, contractors, interns, suppliers, or service providers be liable for any injury, loss, claim, or any direct, indirect, incidental, punitive, special, or consequential damages of any kind—including, without limitation, lost profits, lost revenue, lost savings, loss of data, wall replacement costs, or any similar damages arising from:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Your use of or inability to use the storefront or any ordered product.</li>
            <li>Improper mirror mounting, failure to follow installation instructions, wall plaster failure, or adhesive strip detaching.</li>
            <li>Errors or omissions in storefront content, typographical descriptions, or delayed transit times resulting from courier bottlenecks.</li>
          </ul>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-amber-900">
            <strong>Aggregate Liability Cap:</strong> To the maximum extent permitted by applicable Indian law, our total cumulative liability to you for all claims arising out of or related to an order shall strictly not exceed the actual purchase price paid by you for the specific product giving rise to the claim.
          </div>
        </section>

        {/* Section 19 */}
        <section id="indemnification" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            19. Customer Indemnification
          </h2>
          <p>
            You agree to indemnify, defend, and hold harmless JuztMirrors, its parent entity, subsidiaries, affiliates, partners, officers, directors, agents, contractors, licensors, service providers, subcontractors, suppliers, and employees from any claim, demand, action, or judgment, including reasonable attorneys&rsquo; fees, made by any third party due to or arising out of:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Your breach of these Terms of Service or the documents they incorporate by reference.</li>
            <li>Your violation of any applicable law or the rights of a third party (including intellectual property rights for custom mirror commissions).</li>
            <li>Your negligent or wrongful conduct in utilizing the storefront.</li>
          </ul>
        </section>

        {/* Section 20 */}
        <section id="severability" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            20. Severability of Provisions
          </h2>
          <p>
            In the event that any provision of these Terms of Service is determined to be unlawful, void, or unenforceable under applicable Indian law, such provision shall nonetheless be enforceable to the fullest extent permitted by applicable law, and the unenforceable portion shall be deemed severed from these Terms. Such determination shall not affect the validity and enforceability of any other remaining provisions.
          </p>
        </section>

        {/* Section 21 */}
        <section id="termination" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            21. Termination of Access & Survival of Clauses
          </h2>
          <p>
            The obligations and liabilities of the parties incurred prior to the termination date shall survive the termination of this agreement for all purposes.
          </p>
          <p>
            These Terms of Service are effective unless and until terminated by either you or us. You may terminate these Terms at any time by notifying us that you no longer wish to use our services, or when you cease using our site. If in our sole judgment you fail to comply with any term or provision of these Terms, we may terminate this agreement at any time without notice, denying you access to our storefront.
          </p>
        </section>

        {/* Section 22 */}
        <section id="entire-agreement" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            22. Entire Agreement & Non-Waiver
          </h2>
          <p>
            The failure of JuztMirrors to exercise or enforce any right or provision of these Terms of Service shall not constitute a waiver of such right or provision.
          </p>
          <p>
            These Terms of Service and any policies or operating rules posted by us on this storefront constitute the entire agreement and understanding between you and JuztMirrors, superseding any prior or contemporaneous agreements, communications, and proposals, whether oral or written, between you and us.
          </p>
        </section>

        {/* Section 23 */}
        <section id="governing-law" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            23. Governing Law & Jurisdiction (Bengaluru, India)
          </h2>
          <p>
            These Terms of Service, all related policies, and any separate agreements whereby we provide you products or services shall be governed by, construed, and enforced exclusively in accordance with the substantive <strong>laws of the Republic of India</strong>, without regard to its conflict of law principles.
          </p>
          <p>
            Any dispute, controversy, claim, or legal action arising out of or relating to these Terms, orders, payments, or product deliveries shall be submitted to the exclusive jurisdiction of the competent civil courts located in <strong>Bengaluru, Karnataka, India</strong>.
          </p>
        </section>

        {/* Section 24 */}
        <section id="grievance-redressal" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            24. Grievance Officer & Statutory Compliance
          </h2>
          <p>
            In accordance with Rule 5(3)(b) of the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong> and the <strong>Information Technology Act, 2000</strong>, the name and contact details of the Grievance Officer designated by JuztMirrors are set forth below:
          </p>
          <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-1.5 text-xs sm:text-sm">
            <p><strong>Name:</strong> [Grievance Officer Name — e.g. Compliance Officer]</p>
            <p><strong>Designation:</strong> Head of Consumer Protection & Grievance Redressal</p>
            <p><strong>Entity:</strong> JuztMirrors ([Operating Legal Entity Name])</p>
            <p><strong>Studio Address:</strong> Laser Craft Unit 4B, Industrial Estate, Bengaluru, Karnataka — 560001, India</p>
            <p><strong>Email:</strong> <code>grievance@juztmirrors.com</code> / <code>concierge@juztmirrors.com</code></p>
            <p><strong>WhatsApp Support:</strong> +91 98765 43210 (Mon–Sat, 10:00 AM – 7:00 PM IST)</p>
            <p><strong>Statutory SLA:</strong> Acknowledgment within 48 hours; resolution within 30 days from receipt.</p>
          </div>
          <p className="text-xs text-neutral-500 pt-2">
            For general customer support, order updates, or mounting advice, please contact our concierge desk directly at <code>concierge@juztmirrors.com</code>.
          </p>
        </section>
      </div>
    </LegalPageLayout>
  );
}
