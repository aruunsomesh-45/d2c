import { pageMetadata } from "@/lib/seo/pages";
import { Metadata } from "next";
import { PolicyLayout as LegalPageLayout, TocItem } from "@/components/policies/PolicyLayout";

export const metadata: Metadata = pageMetadata("/pages/refund-policy");

const TOC: TocItem[] = [
  { id: "overview", title: "1. Overview & Your Rights" },
  { id: "cancellations", title: "2. Cancelling an Order" },
  { id: "returns", title: "3. Returns, Exchanges & Eligibility" },
  { id: "damaged-defective", title: "4. Damaged, Defective & Incorrect Orders" },
  { id: "inspection-refunds", title: "5. Inspection & Refund Timelines" },
  { id: "return-shipping", title: "6. Return Shipping & Payment Method" },
  { id: "disputes", title: "7. Disputes & Support" },
];

const H2 = "text-xl sm:text-2xl font-serif font-normal text-[#1B1717] border-b border-[#C9C4B5]/60 pb-2";
const CODE = "bg-[#EDEBDD] text-[#810100] px-1.5 py-0.5 rounded-xs";

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Returns, refunds and cancellations"
      subtitle="Clear return, refund and cancellation terms for our acrylic, convex and wall mirrors, backed by our 100% transit damage guarantee."
      effectiveDate="November 1, 2026"
      lastUpdated="November 8, 2026"
      toc={TOC}
    >
      <div className="space-y-10 text-[#1B1717] leading-relaxed text-sm sm:text-base font-sans">
        {/* 1 */}
        <section id="overview" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>1. Overview & Your Rights</h2>
          <p>
            Every <strong>JuztMirrors</strong> acrylic mirror and convex wall mirror is made from precision-cut, optical-grade acrylic. This policy sets out how returns, refunds and cancellations work. It follows the <strong>Consumer Protection Act, 2019</strong> and the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>, and it doesn&apos;t affect any rights you have under Indian law.
          </p>
          <p>
            Every order is covered by our <strong>100% Transit Guarantee</strong>: if a mirror arrives damaged, we replace it at no cost to you.
          </p>
        </section>

        {/* 2 */}
        <section id="cancellations" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>2. Cancelling an Order</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Standard mirrors:</strong> You can cancel free of charge until the courier dispatches the order, usually within 12 to 24 hours of placing it. Once a tracking number (AWB) is generated, the order can&apos;t be cancelled. Once it arrives, you can start a standard return.
            </li>
            <li>
              <strong>Custom and personalised mirrors:</strong> Custom sizes, engravings and logos go into laser cutting within <strong>12 hours</strong> of ordering. Request a cancellation by email or WhatsApp within that window. Once the acrylic has been cut, the order can&apos;t be cancelled or refunded.
            </li>
          </ul>
        </section>

        {/* 3 */}
        <section id="returns" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>3. Returns, Exchanges & Eligibility</h2>
          <p>
            A standard acrylic or convex mirror can be returned for a change of mind if all of these apply:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>The return is requested within <strong>7 calendar days</strong> of delivery, as shown by the courier tracking.</li>
            <li>The mirror is unused, unmounted and undamaged.</li>
            <li>The protective film is still on and hasn&apos;t been peeled.</li>
            <li>No adhesive pads, tape, glue or wall brackets have touched the backing.</li>
            <li>All accessories are returned: swivel ball mounts, wall screws, the microfibre cloth and the instructions.</li>
          </ul>

          <p className="pt-2">Standard and custom products are treated differently:</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse border border-[#C9C4B5]/60 text-left">
              <thead>
                <tr className="bg-[#EDEBDD] text-[#1B1717] font-semibold">
                  <th className="p-3 border border-[#C9C4B5]/60">Product</th>
                  <th className="p-3 border border-[#C9C4B5]/60">Change of mind</th>
                  <th className="p-3 border border-[#C9C4B5]/60">Defect or transit damage</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-3 border border-[#C9C4B5]/60 font-medium">Standard mirrors (catalog silhouettes and convex lenses)</td>
                  <td className="p-3 border border-[#C9C4B5]/60 text-[#810100] font-medium">Eligible within 7 days, unused with film intact</td>
                  <td className="p-3 border border-[#C9C4B5]/60 text-[#810100] font-medium">Free replacement or full refund</td>
                </tr>
                <tr className="bg-[#EDEBDD]/40">
                  <td className="p-3 border border-[#C9C4B5]/60 font-medium">Custom sizes, engravings and logos</td>
                  <td className="p-3 border border-[#C9C4B5]/60 text-[#5D5552] font-medium">Non-returnable and non-refundable</td>
                  <td className="p-3 border border-[#C9C4B5]/60 text-[#810100] font-medium">Free replacement if defective or damaged in transit</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="pt-2">Returns are not accepted for:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Custom or personalised products, except for defects or transit damage.</li>
            <li>Mirrors with the protective film removed, peeled or tampered with.</li>
            <li>Mirrors that have been mounted with glue or pads, or drilled.</li>
            <li>Damage from abrasive cleaners, ammonia or glass sprays, alcohol, or rough paper towels.</li>
            <li>Requests made after the return window has closed.</li>
          </ul>
          <p>
            To exchange an eligible, unused standard mirror for another size or silhouette, email <code className={CODE}>juztmirrors@gmail.com</code>. Once the return passes inspection, we credit the exchange or invoice any price difference.
          </p>
        </section>

        {/* 4 */}
        <section id="damaged-defective" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>4. Damaged, Defective & Incorrect Orders</h2>
          <div className="p-5 rounded-xl bg-[#EDEBDD] border border-[#810100]/40 text-xs sm:text-sm text-[#1B1717] space-y-2">
            <h3 className="font-semibold text-[#810100] text-sm uppercase tracking-wide">100% Transit Damage Guarantee</h3>
            <p className="text-[#5D5552]">
              If your mirror arrives cracked, chipped or broken, we send a replacement within <strong>24 business hours</strong> of verifying your claim. You pay no return shipping and no fees.
            </p>
          </div>
          <p className="font-semibold text-[#1B1717] pt-2">To claim transit damage:</p>
          <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>Tell us within <strong>48 hours</strong> of delivery.</li>
            <li>Photograph or film the outer box, the shipping label and the broken mirror.</li>
            <li>Send the photos to <code className={CODE}>juztmirrors@gmail.com</code> or to our WhatsApp desk at <code className={CODE}>+91 94425 63731 / +91 95666 85399</code>, quoting your order ID.</li>
            <li>After we verify the photos, we dispatch the replacement.</li>
          </ol>
          <p>
            <strong>Manufacturing defects</strong> (such as backing delamination, internal clouding or chipped edges) qualify for a replacement or full refund within <strong>30 days</strong> of delivery.
          </p>
          <p className="text-xs sm:text-sm text-[#5D5552] bg-[#EDEBDD] p-4 rounded-xl border border-[#C9C4B5]/70">
            <strong className="text-[#1B1717]">Acrylic flex is not a defect.</strong> Acrylic is lightweight and up to 17 times more impact-resistant than glass. If a large sheet is mounted on an uneven or curved wall, the reflection will distort. Mounting flat against smooth, rigid MDF or plywood prevents this.
          </p>
          <p>
            If you receive the wrong model, diameter, thickness or rim colour, tell us within 48 hours. We arrange a free reverse pickup and send the correct mirror as a priority. Missing mounting hardware (swivel brackets, anchor screws or spacer pads) is also sent to you at no cost, if you report it within 48 hours.
          </p>
        </section>

        {/* 5 */}
        <section id="inspection-refunds" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>5. Inspection & Refund Timelines</h2>
          <p>
            When a return reaches our Chennai studio, our quality team inspects it within <strong>48 hours</strong>. We check the protective film, look for scratches or cleaning streaks, and confirm that all mounting parts are included. You&apos;ll get an email confirming approval or rejection, with photos of the inspection.
          </p>
          <p>
            After approval, the refund starts within <strong>24 to 48 hours</strong>. It usually reaches your account within <strong>5 to 7 business days</strong>, depending on your bank.
          </p>
        </section>

        {/* 6 */}
        <section id="return-shipping" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>6. Return Shipping & Payment Method</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Defective, damaged or incorrect orders:</strong> JuztMirrors arranges and pays for the reverse pickup.
            </li>
            <li>
              <strong>Change of mind:</strong> a reverse logistics and restocking fee of <strong>₹350 to ₹750, depending on box size</strong> is deducted from your refund. Alternatively, you can ship the mirror back to us with insured courier.
            </li>
          </ul>
          <p>
            Refunds go back to the <strong>original payment method</strong> used at checkout, whether that&apos;s UPI, a card, or net banking through Razorpay. We don&apos;t issue cash refunds or cheques. If you have a refund ARN but the money hasn&apos;t arrived after 7 business days, check with your bank first, then contact <code className={CODE}>juztmirrors@gmail.com</code>. We&apos;ll provide the payment trace to help your bank.
          </p>
        </section>

        {/* 7 */}
        <section id="disputes" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>7. Disputes & Support</h2>
          <p>
            For any unresolved return or refund issue, contact our Grievance Officer at <code className={CODE}>juztmirrors@gmail.com</code>. We acknowledge every complaint within 48 hours and aim to resolve it within 30 days, as required by the Consumer Protection (E-Commerce) Rules, 2020.
          </p>
          <p>
            For general questions, email <code className={CODE}>juztmirrors@gmail.com</code> or message our WhatsApp desk.
          </p>
        </section>
      </div>
      <section className="space-y-3">
        <h2 className={H2}>How to contact us about an order</h2>
        <p>Include your order number and describe the issue so our team can find your purchase. <a href="/contact" className="underline">Contact JuztMirrors</a></p>
      </section>
    </LegalPageLayout>
  );
}
