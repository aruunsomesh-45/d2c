import { Metadata } from "next";
import { LegalPageLayout, TocItem } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy — JuztMirrors",
  description:
    "Official Shipping and Delivery Policy of JuztMirrors. Understand our Pan-India express delivery timelines, multi-layer fragile mirror packaging, transit insurance, and tracking.",
  alternates: {
    canonical: "/pages/shipping-policy",
  },
};

const TOC: TocItem[] = [
  { id: "introduction", title: "1. Introduction" },
  { id: "order-confirmation", title: "2. Order Confirmation" },
  { id: "processing-timeframe", title: "3. Order Processing & Crafting Timeframes" },
  { id: "dispatch-timeframe", title: "4. Dispatch Notifications" },
  { id: "shipping-partners", title: "5. Logistics & Courier Partners" },
  { id: "delivery-locations", title: "6. Serviceable Delivery Locations" },
  { id: "delivery-timelines", title: "7. Estimated Delivery Timelines" },
  { id: "shipping-charges", title: "8. Shipping Fees & Charges" },
  { id: "free-shipping", title: "9. Free Express Shipping Eligibility" },
  { id: "tracking-shipment", title: "10. Real-Time Tracking Information" },
  { id: "delivery-attempts", title: "11. Delivery Attempts & Failed Handoff" },
  { id: "incorrect-address", title: "12. Inaccurate Delivery Addresses & Re-Routing" },
  { id: "undelivered-packages", title: "13. Undelivered & Returned Packages (RTO)" },
  { id: "damaged-packages", title: "14. Damaged Outer Packages & Transit Protocol" },
  { id: "lost-shipments", title: "15. Lost Shipments & Claims" },
  { id: "shipping-delays", title: "16. Unforeseen Delays & Force Majeure" },
  { id: "fragile-handling", title: "17. Industrial Fragile Packaging Standards" },
  { id: "shipping-support", title: "18. Shipping Support Desk" },
];

export default function ShippingPolicyPage() {
  return (
    <LegalPageLayout
      title="Shipping & Delivery Policy"
      subtitle="How we engineer multi-layer protective packaging, partner with express couriers across India, and guarantee safe arrival of your mirrors."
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
            At <strong>JuztMirrors</strong>, we recognize that delivering optical acrylic mirrors and wide-angle convex lenses requires specialized logistics engineering. Every mirror that leaves our Bengaluru studio workshop is encased in protective film, shock-absorbing honeycomb pads, and rigid edge guards to ensure immaculate delivery across all serviceable Indian PIN codes.
          </p>
          <p>
            This policy outlines our processing workflows, courier partnerships, delivery timelines, and transit responsibilities under the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>.
          </p>
        </section>

        {/* Section 2 */}
        <section id="order-confirmation" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            2. Order Confirmation
          </h2>
          <p>
            Upon successful checkout via our Shopify checkout system, you will immediately receive an automated <strong>Order Confirmation</strong> via email and SMS/WhatsApp. This confirmation includes your unique Order ID, tax breakdown, billing summary, and the selected shipping address.
          </p>
          <p>
            Please review the shipping address immediately upon receipt. If you detect an error in your flat number, street name, or PIN code, alert us within <strong>4 hours</strong> at <code>concierge@juztmirrors.com</code> before warehouse processing begins.
          </p>
        </section>

        {/* Section 3 */}
        <section id="processing-timeframe" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            3. Order Processing & Crafting Timeframes
          </h2>
          <p>
            Because our catalog spans both ready-to-ship editions and made-to-order architectural pieces, processing times vary by product category:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Standard In-Stock Mirrors (Convex Traffic Mirrors, Core Acrylic Silhouettes):</strong> Processed, inspected, and packaged within <strong>1 to 2 business days</strong> (Monday to Saturday, excluding public holidays).
            </li>
            <li>
              <strong>Custom Dimensions & Personalized Commissions:</strong> Individually programmed for precision CNC/laser cutting, hand-beveled, and optical backing cured within <strong>3 to 5 business days</strong> prior to dispatch.
            </li>
          </ul>
        </section>

        {/* Section 4 */}
        <section id="dispatch-timeframe" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            4. Dispatch Notifications
          </h2>
          <p>
            As soon as your shipment is handed over to our courier partner at our Bengaluru fulfillment hub, an automated <strong>Dispatch Notification</strong> is transmitted to your registered mobile number and email. This notification contains your courier partner name, Air Waybill (AWB) consignment number, and a direct link for live tracking.
          </p>
        </section>

        {/* Section 5 */}
        <section id="shipping-partners" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            5. Logistics & Courier Partners
          </h2>
          <p>
            We partner exclusively with certified, trackable national express logistics providers specializing in fragile and volumetric parcel handling across India, including <strong>[Delhivery, Bluedart Express, DTDC, Xpressbees, and Shiprocket]</strong>. We do not dispatch mirrors via untracked postal services.
          </p>
        </section>

        {/* Section 6 */}
        <section id="delivery-locations" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            6. Serviceable Delivery Locations
          </h2>
          <p>
            We ship to over 19,000 PIN codes across all 28 states and 8 union territories in India. If your delivery destination is classified as an Out-of-Delivery Area (ODA) by primary couriers, our concierge desk will reach out to arrange alternative delivery options or coordinate with the nearest regional courier hub.
          </p>
          <p className="text-xs text-neutral-500 italic">
            *International shipping outside India is currently not supported via our automated storefront. International custom commissions may be arranged offline via concierge enquiry.
          </p>
        </section>

        {/* Section 7 */}
        <section id="delivery-timelines" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            7. Estimated Delivery Timelines
          </h2>
          <p>
            Following courier dispatch from our Bengaluru workshop, estimated transit times are as follows:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse border border-neutral-200 text-left">
              <thead>
                <tr className="bg-neutral-100 text-neutral-900 font-semibold">
                  <th className="p-3 border border-neutral-200">Destination Zone</th>
                  <th className="p-3 border border-neutral-200">Key Locations</th>
                  <th className="p-3 border border-neutral-200">Estimated Transit Time</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-3 border border-neutral-200 font-medium">Metro Tier-1 Cities</td>
                  <td className="p-3 border border-neutral-200">Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, Kolkata, Pune</td>
                  <td className="p-3 border border-neutral-200 font-semibold text-emerald-800">2 to 4 Business Days</td>
                </tr>
                <tr className="bg-neutral-50/50">
                  <td className="p-3 border border-neutral-200 font-medium">Tier-2 & Tier-3 Cities</td>
                  <td className="p-3 border border-neutral-200">State capitals, major commercial hubs across India</td>
                  <td className="p-3 border border-neutral-200">4 to 6 Business Days</td>
                </tr>
                <tr>
                  <td className="p-3 border border-neutral-200 font-medium">North-East & Remote Areas</td>
                  <td className="p-3 border border-neutral-200">Jammu & Kashmir, Ladakh, Assam, Meghalaya, remote hill stations</td>
                  <td className="p-3 border border-neutral-200">6 to 9 Business Days</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 8 */}
        <section id="shipping-charges" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            8. Shipping Fees & Charges
          </h2>
          <p>
            Shipping costs are calculated transparently during the Shopify checkout flow based on destination PIN code and total package volumetric weight:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Standard Pan-India Surface Express Shipping: <strong>[₹149 to ₹299]</strong> for standard orders below the free shipping threshold.</li>
            <li>Large Architectural Convex Mirror Crates (over 24-inch diameter): Volumetric handling charges may apply and will be clearly itemized before payment.</li>
          </ul>
        </section>

        {/* Section 9 */}
        <section id="free-shipping" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            9. Free Express Shipping Eligibility
          </h2>
          <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs sm:text-sm text-emerald-950 space-y-1">
            <span className="font-semibold block uppercase tracking-wider text-[11px]">Free Shipping Qualification</span>
            <p>
              We proudly offer <strong>100% Free Express Shipping</strong> on all prepaid orders exceeding <strong>[₹1,999]</strong> across all serviceable Indian PIN codes. Promotional campaigns may offer universal free shipping across the entire catalog as indicated in the site banner.
            </p>
          </div>
        </section>

        {/* Section 10 */}
        <section id="tracking-shipment" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            10. Real-Time Tracking Information
          </h2>
          <p>
            You can monitor your consignment&rsquo;s transit status 24/7. Courier tracking links update within 12 hours of package scan at our fulfillment hub. If your tracking page displays no movement for more than 48 consecutive hours during business days, contact our logistics concierge for an immediate investigation.
          </p>
        </section>

        {/* Section 11 */}
        <section id="delivery-attempts" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            11. Delivery Attempts & Failed Handoff
          </h2>
          <p>
            Our courier partners make up to <strong>three (3) consecutive delivery attempts</strong> before initiating Return-to-Origin (RTO). The courier will attempt to contact you via the telephone number provided during checkout.
          </p>
          <p>
            If you anticipate being unavailable, you can reschedule delivery directly through the courier tracking portal or authorize a building security gate/neighbor handoff.
          </p>
        </section>

        {/* Section 12 */}
        <section id="incorrect-address" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            12. Inaccurate Delivery Addresses & Re-Routing
          </h2>
          <p>
            JuztMirrors is not responsible for failed deliveries resulting from incomplete or inaccurate addresses provided at checkout (e.g. incorrect 6-digit PIN codes or missing apartment numbers). If a package must be re-routed after dispatch, additional courier re-manifesting charges of <strong>[₹200]</strong> will apply.
          </p>
        </section>

        {/* Section 13 */}
        <section id="undelivered-packages" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            13. Undelivered & Returned Packages (RTO)
          </h2>
          <p>
            If a package is returned to our Bengaluru facility due to repeated customer unavailability, customer refusal, or incorrect address, our team will contact you. For standard catalog orders, we can re-ship the item upon payment of return and re-dispatch courier charges, or issue a refund minus the two-way transit courier costs incurred.
          </p>
        </section>

        {/* Section 14 */}
        <section id="damaged-packages" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            14. Damaged Outer Packages & Transit Protocol
          </h2>
          <p>
            If a courier attempts delivery of a crate that is visibly crushed, wet, pierced, or severely damaged:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>You may <strong>refuse delivery</strong> with the courier delivery agent and clearly write &ldquo;Refused due to severe box damage&rdquo; on the delivery proof sheet.</li>
            <li>Alternatively, accept the delivery, immediately take a continuous <strong>unboxing video</strong> showing the damaged exterior before opening, and capture the mirror condition inside.</li>
            <li>Notify us within <strong>48 hours</strong> at <code>concierge@juztmirrors.com</code> to invoke our 100% Transit Guarantee for an immediate replacement.</li>
          </ul>
        </section>

        {/* Section 15 */}
        <section id="lost-shipments" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            15. Lost Shipments & Claims
          </h2>
          <p>
            If a consignment shows no courier scans for seven (7) business days, we initiate a formal trace inquiry with the logistics management. If the package is declared lost in transit by the carrier, JuztMirrors immediately dispatches a brand-new replacement at zero cost or issues a 100% full refund at your preference.
          </p>
        </section>

        {/* Section 16 */}
        <section id="shipping-delays" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            16. Unforeseen Delays & Force Majeure
          </h2>
          <p>
            Delivery timelines are estimates provided in good faith. Transit times may be impacted by conditions beyond reasonable commercial control, including extreme weather events (monsoon flooding, cyclones), regional bandhs, state border transit checkpoints, strikes, or national holidays. We proactively communicate delayed status in such instances.
          </p>
        </section>

        {/* Section 17 */}
        <section id="fragile-handling" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            17. Industrial Fragile Packaging Standards
          </h2>
          <p>
            To guarantee optical integrity and eliminate transit breakage, our packing workflow incorporates five layers of industrial defense:
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm">
            <li><strong>Surface Protective Foil:</strong> Factory peel film preventing dust and surface micro-scratches.</li>
            <li><strong>High-Density Edge Protectors:</strong> Reinforced rigid foam corners cushioning all perimeter bevels.</li>
            <li><strong>Thermal Bubble Wrap:</strong> Shock-absorbing multi-layer air cushioning.</li>
            <li><strong>Heavy-Duty Corrugated Shell:</strong> 5-ply or 7-ply virgin Kraft corrugated master carton.</li>
            <li><strong>Reinforced Wood Skeleton / Honeycomb Stiffener:</strong> Structural rigid wooden bracing for all mirrors with dimensions exceeding 24 inches.</li>
          </ol>
        </section>

        {/* Section 18 */}
        <section id="shipping-support" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            18. Shipping Support Desk
          </h2>
          <p>
            For any delivery escalations, tracking discrepancies, or address revisions, reach out directly to our dedicated logistics support desk:
          </p>
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs sm:text-sm space-y-1">
            <p><strong>Logistics Email:</strong> <code>concierge@juztmirrors.com</code> (Subject: <em>&ldquo;Shipping Escalation - Order ID&rdquo;</em>)</p>
            <p><strong>WhatsApp Logistics Desk:</strong> <code>+91 98765 43210</code> (Mon–Sat, 10 AM – 7 PM IST)</p>
          </div>
        </section>
      </div>
    </LegalPageLayout>
  );
}
