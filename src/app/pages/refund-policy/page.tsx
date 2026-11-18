import { Metadata } from "next";
import { LegalPageLayout, TocItem } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Refund, Return & Cancellation Policy — JuztMirrors",
  description:
    "Official Refund, Return, Transit Damage, and Cancellation Policy of JuztMirrors. Discover return eligibility, transit replacement guarantees, and custom commission policies.",
  alternates: {
    canonical: "/pages/refund-policy",
  },
};

const TOC: TocItem[] = [
  { id: "introduction", title: "1. Introduction" },
  { id: "order-cancellation", title: "2. Order Cancellation Window" },
  { id: "return-eligibility", title: "3. Return Eligibility Criteria" },
  { id: "request-timeframe", title: "4. Return Request Timeframe" },
  { id: "product-condition", title: "5. Product Condition & Protective Film" },
  { id: "packaging-requirements", title: "6. Original Packaging Standards" },
  { id: "standard-vs-custom", title: "7. Standard vs. Personalised Products" },
  { id: "transit-damage", title: "8. Damaged Products (100% Transit Guarantee)" },
  { id: "defective-products", title: "9. Manufacturing Defects vs. Acrylic Flex" },
  { id: "wrong-products", title: "10. Incorrect Orders Delivered" },
  { id: "missing-components", title: "11. Missing Items & Mounting Hardware" },
  { id: "non-returnable-items", title: "12. Non-Returnable Product Categories" },
  { id: "exchanges", title: "13. Product Exchanges" },
  { id: "approval-process", title: "14. Studio Inspection & Refund Approval" },
  { id: "refund-timeline", title: "15. Refund Processing Timeline" },
  { id: "original-payment", title: "16. Refund Reimbursement Method" },
  { id: "gateway-delays", title: "17. Banking & Payment Gateway Delays" },
  { id: "shipping-charges", title: "18. Return Shipping Responsibilities" },
  { id: "disputes-support", title: "19. Consumer Disputes & Grievance Support" },
];

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Refund, Return & Cancellation Policy"
      subtitle="Transparent, consumer-first policies governing returns, our 100% Transit Guarantee, cancellations, and statutory consumer rights across India."
      effectiveDate="November 1, 2026"
      lastUpdated="November 8, 2026"
      toc={TOC}
    >
      <div className="space-y-10 text-neutral-800 leading-relaxed text-sm sm:text-base">
        {/* Section 1 */}
        <section id="introduction" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            1. Introduction
          </h2>
          <p>
            At <strong>JuztMirrors</strong>, every sculptural acrylic mirror and wide-angle convex lens is manufactured from precision-calibrated, optical-grade virgin polymers. Because mirrors are sensitive optical home decor items, we maintain clear, fair, and legally compliant policies in strict alignment with the <strong>Consumer Protection Act, 2019</strong> and the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>.
          </p>
          <p>
            This policy outlines your statutory rights, return procedures, order cancellations, and our renowned <strong>100% Transit Guarantee</strong>.
          </p>
        </section>

        {/* Section 2 */}
        <section id="order-cancellation" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            2. Order Cancellation Window
          </h2>
          <p>
            You may cancel an order subject to the following processing stages:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Standard Catalog Mirrors:</strong> Cancellations are accepted free of charge at any time <em>prior to courier dispatch</em> (typically within 12 to 24 hours of placing your order). Once a consignment tracking number (AWB) is generated, cancellations cannot be processed; you must receive the parcel and initiate a standard return.
            </li>
            <li>
              <strong>Custom & Personalized Commissions:</strong> Bespoke silhouettes, customized dimensions, and engraved mirrors enter CAD laser cutting within <strong>12 hours</strong> of order placement. Cancellations must be requested via email or WhatsApp within this 12-hour window. Once acrylic raw material has been precision-cut, custom orders cannot be cancelled or refunded.
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section id="return-eligibility" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            3. Return Eligibility Criteria
          </h2>
          <p>
            To qualify for a valid return of a standard, non-personalized product:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>The return request must be submitted within the statutory return timeframe.</li>
            <li>The mirror must be completely unused, unmounted, and undamaged.</li>
            <li>The factory protective surface peel-off film must remain completely intact and unpeeled.</li>
            <li>No adhesive tape, wall mounting pads, glue, or wall brackets must have been adhered to the backing plate.</li>
            <li>All original accessories (swivel ball mounts, wall screws, microfiber cleaning cloth, instructions) must be returned intact.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section id="request-timeframe" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            4. Return Request Timeframe
          </h2>
          <p>
            Return requests for eligible standard catalog mirrors must be initiated within <strong>[7 calendar days]</strong> of confirmed delivery as reported by the courier tracking system. Requests initiated after 7 calendar days cannot be accommodated.
          </p>
          <p>
            <em>Note on Transit Damage:</em> As outlined in Section 8, claims for transit damage must be reported within <strong>48 hours</strong> of physical delivery.
          </p>
        </section>

        {/* Section 5 */}
        <section id="product-condition" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            5. Product Condition & Protective Film Requirements
          </h2>
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs sm:text-sm text-amber-900 space-y-1">
            <span className="font-semibold block uppercase tracking-wider text-[11px]">Crucial Inspection Requirement: The Protective Peel Film</span>
            <p>
              Every JuztMirrors optical acrylic mirror is shipped with a factory-applied opaque or translucent protective plastic film. <strong>Do NOT remove the protective film until you have thoroughly inspected the product dimensions, mounting orientation, and overall integrity.</strong> Once the protective film is removed or partially peeled, the item is classified as used and becomes ineligible for discretionary preference returns due to susceptibility to micro-scratches.
            </p>
          </div>
        </section>

        {/* Section 6 */}
        <section id="packaging-requirements" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            6. Original Packaging Standards
          </h2>
          <p>
            Mirrors must be securely repacked in their original shock-absorbent multi-layer shipping container, including the internal honeycomb cardboard supports, foam corner protectors, and bubble wrap.
          </p>
          <p>
            If a mirror is returned in non-standard or deficient packaging and sustains damage during reverse transit, the customer may be held liable for the resulting loss of product value.
          </p>
        </section>

        {/* Section 7 */}
        <section id="standard-vs-custom" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            7. Standard vs. Personalised & Made-to-Order Products
          </h2>
          <p>
            Under Indian consumer protection principles, personalized and customized goods represent an exception to standard return privileges:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse border border-neutral-200 text-left">
              <thead>
                <tr className="bg-neutral-100 text-neutral-900 font-semibold">
                  <th className="p-3 border border-neutral-200">Product Category</th>
                  <th className="p-3 border border-neutral-200">Return for Customer Preference</th>
                  <th className="p-3 border border-neutral-200">Return for Defect or Transit Damage</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-3 border border-neutral-200 font-medium">Standard Catalog Mirrors (Stocked Silhouettes, 160° Convex Lenses)</td>
                  <td className="p-3 border border-neutral-200 text-emerald-700 font-medium">Eligible within 7 days (Unused with film intact)</td>
                  <td className="p-3 border border-neutral-200 text-emerald-700 font-medium">100% Free Replacement or Full Refund</td>
                </tr>
                <tr className="bg-neutral-50/50">
                  <td className="p-3 border border-neutral-200 font-medium">Custom Dimensions, Monogram Engravings, Bespoke Logos</td>
                  <td className="p-3 border border-neutral-200 text-rose-700 font-medium">Non-Returnable / Non-Refundable</td>
                  <td className="p-3 border border-neutral-200 text-emerald-700 font-medium">100% Free Replacement if defective or transit-damaged</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 8 */}
        <section id="transit-damage" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            8. Damaged Products (The 100% Transit Guarantee)
          </h2>
          <p>
            We take pride in our industrial wooden crate and reinforced honeycomb packing. However, in the rare event that courier mishandling results in a cracked, chipped, or shattered mirror:
          </p>
          <div className="p-5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs sm:text-sm text-emerald-950 space-y-2">
            <h3 className="font-semibold text-emerald-900 text-sm uppercase tracking-wide">
              Our 100% Transit Damage Guarantee: Zero-Cost Replacement
            </h3>
            <p>
              If your mirror arrives damaged, we dispatch a brand-new replacement within <strong>24 business hours</strong> of claim verification with zero return shipping charges and zero deductible fees.
            </p>
          </div>
          <p className="font-semibold text-neutral-900 pt-2">Protocol for Claiming Transit Damage:</p>
          <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>Notify us within <strong>48 hours</strong> of courier delivery timestamp.</li>
            <li>Take clear photographs and a short video clip of the damaged outer box, shipping label, and the cracked/broken mirror.</li>
            <li>Send the media to <code>concierge@juztmirrors.com</code> or our official WhatsApp desk at <code>+91 98765 43210</code> quoting your Order ID.</li>
            <li>Upon visual verification, our studio dispatches an expedited replacement immediately.</li>
          </ol>
        </section>

        {/* Section 9 */}
        <section id="defective-products" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            9. Manufacturing Defects vs. Inherent Acrylic Flex
          </h2>
          <p>
            We stand behind our craftsmanship. True manufacturing defects (such as reflective backing delamination, internal polymer clouding, or laser edge chipping) qualify for immediate replacement or full refund within thirty (30) days of delivery.
          </p>
          <p className="text-xs sm:text-sm text-neutral-600 bg-neutral-50 p-4 rounded-xl border border-neutral-200">
            <strong>Important Technical Distinction Regarding Acrylic Flex:</strong> Acrylic is an inherently flexible, lightweight polymer (up to 17x more impact-resistant than glass). As stated in our product mounting guidelines, if a large acrylic sheet is mounted onto an uneven, textured, or curved wall, natural optical reflection distortion (&ldquo;funhouse effect&rdquo;) will occur. Optical distortion resulting from uneven wall substrates or improper mounting is not a manufacturing defect. Mounting flat against rigid, smooth MDF/plywood backing eliminates distortion.
          </p>
        </section>

        {/* Section 10 */}
        <section id="wrong-products" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            10. Incorrect Orders Delivered
          </h2>
          <p>
            If you receive a mirror model, diameter, thickness, or rim color different from what was specified in your order confirmation, notify us within 48 hours. We arrange a complimentary reverse courier pickup and dispatch the correct mirror on priority.
          </p>
        </section>

        {/* Section 11 */}
        <section id="missing-components" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            11. Missing Items & Mounting Hardware
          </h2>
          <p>
            If any mounting accessories (such as convex ball-and-socket swivel brackets, anchor screws, or spacer pads) are missing from your package, alert our studio within 48 hours. We express courier the missing components immediately at our expense.
          </p>
        </section>

        {/* Section 12 */}
        <section id="non-returnable-items" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            12. Non-Returnable Product Categories
          </h2>
          <p>
            In conformity with applicable e-commerce regulations, returns cannot be accepted under the following conditions:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Customized, bespoke commission, or personalized monogram products (except for manufacturing defect or transit damage).</li>
            <li>Mirrors with removed, peeled, or tampered factory protective films.</li>
            <li>Mirrors that have been installed, mounted with adhesive glue/pads, or drilled into.</li>
            <li>Damage resulting from cleaning with abrasive chemicals, ammonia-based glass sprays (Windex), alcohol rubs, or coarse paper towels.</li>
            <li>Return requests submitted after the expiration of the 7-day return window.</li>
          </ul>
        </section>

        {/* Section 13 */}
        <section id="exchanges" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            13. Product Exchanges
          </h2>
          <p>
            If you wish to exchange an eligible, unused standard mirror for a different size or silhouette, submit an exchange request to <code>concierge@juztmirrors.com</code>. Once the returned item passes studio inspection, we credit your account or invoice the price differential for the exchange shipment.
          </p>
        </section>

        {/* Section 14 */}
        <section id="approval-process" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            14. Studio Inspection & Refund Approval Process
          </h2>
          <p>
            Upon receipt of a returned mirror at our Bengaluru studio workshop, our quality control team conducts an optical and surface inspection within <strong>48 hours</strong>. We inspect:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Integrity of the protective surface film.</li>
            <li>Absence of micro-scratches or cleaning streaks.</li>
            <li>Presence of all original mounting components and hardware.</li>
          </ul>
          <p>
            You will receive an automated email notification confirming whether your return has been approved or rejected with photographic inspection notes.
          </p>
        </section>

        {/* Section 15 */}
        <section id="refund-timeline" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            15. Refund Processing Timeline
          </h2>
          <p>
            Once approved, refunds are initiated immediately from our commerce platform within <strong>24 to 48 hours</strong>. The credited funds typically reflect in your account within <strong>[5 to 7 business days]</strong> depending on your banking institution.
          </p>
        </section>

        {/* Section 16 */}
        <section id="original-payment" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            16. Refund Reimbursement Method
          </h2>
          <p>
            All refunds are routed strictly through the <strong>original payment method</strong> used during checkout (e.g. original UPI VPA, Credit Card, Debit Card, or Net Banking rail via Razorpay). We do not issue cash refunds or paper cheques under any circumstances to prevent financial fraud.
          </p>
        </section>

        {/* Section 17 */}
        <section id="gateway-delays" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            17. Banking & Payment Gateway Delays
          </h2>
          <p>
            If you have received an official refund confirmation ARN (Acquirer Reference Number) from JuztMirrors but have not received funds after 7 business days, check your bank statement, contact your card issuing bank, and then notify us at <code>concierge@juztmirrors.com</code>. We provide payment gateway trace logs to assist your bank in clearing the funds.
          </p>
        </section>

        {/* Section 18 */}
        <section id="shipping-charges" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            18. Return Shipping Responsibilities
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Defective, Damaged, or Incorrect Orders:</strong> 100% free reverse pickup arranged and paid for by JuztMirrors.
            </li>
            <li>
              <strong>Customer Discretionary Returns (Change of Mind):</strong> For approved returns based solely on buyer preference, a nominal reverse logistics and restocking fee of <strong>[₹350 to ₹750 depending on crate dimensions]</strong> will be deducted from the refund payout, or the customer may arrange insured courier return to our studio.
            </li>
          </ul>
        </section>

        {/* Section 19 */}
        <section id="disputes-support" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            19. Consumer Disputes & Grievance Support
          </h2>
          <p>
            If you have an unresolved dispute regarding a return or refund decision, you may escalate the matter directly to our statutory Grievance Officer at <code>grievance@juztmirrors.com</code>. All consumer grievances are acknowledged within 48 hours and definitively resolved within 30 days under the Consumer Protection (E-Commerce) Rules, 2020.
          </p>
        </section>
      </div>
    </LegalPageLayout>
  );
}
