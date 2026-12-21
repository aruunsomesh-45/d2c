import { pageMetadata } from "@/lib/seo/pages";
import { Metadata } from "next";
import { PolicyLayout as LegalPageLayout, TocItem } from "@/components/policies/PolicyLayout";

export const metadata: Metadata = pageMetadata("/pages/shipping-policy");

const TOC: TocItem[] = [
  { id: "overview", title: "1. Orders & Processing Times" },
  { id: "couriers", title: "2. Couriers, Coverage & Delivery Times" },
  { id: "fees", title: "3. Shipping Fees & Free Shipping" },
  { id: "tracking", title: "4. Tracking, Delivery Attempts & Returns to Origin" },
  { id: "damage-loss", title: "5. Damaged, Lost & Delayed Shipments" },
  { id: "packaging", title: "6. Fragile Packaging Standards" },
  { id: "support", title: "7. Shipping Support" },
];

const H2 = "text-xl sm:text-2xl font-serif font-normal text-[#1B1717] border-b border-[#C9C4B5]/60 pb-2";
const CODE = "bg-[#EDEBDD] text-[#810100] px-1.5 py-0.5 rounded-xs";
const TH = "p-3 border border-[#C9C4B5]/60";
const TD = "p-3 border border-[#C9C4B5]/60";

export default function ShippingPolicyPage() {
  return (
    <LegalPageLayout
      title="Shipping and delivery policy"
      subtitle="How we pack, ship and track our mirrors, with fragile-item packaging and delivery across India."
      effectiveDate="November 1, 2026"
      lastUpdated="November 8, 2026"
      toc={TOC}
    >
      <div className="space-y-10 text-[#1B1717] leading-relaxed text-sm sm:text-base font-sans">
        {/* 1 */}
        <section id="overview" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>1. Orders & Processing Times</h2>
          <p>
            Every <strong>JuztMirrors</strong> mirror leaves our Chennai studio in protective film, honeycomb padding and rigid edge guards. This policy covers how we process orders, which couriers we use, and what to expect for delivery across India, under the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>.
          </p>
          <p>
            After checkout through our Shopify store, you&apos;ll get an <strong>order confirmation</strong> by email and WhatsApp or SMS. It includes your order ID, price breakdown and shipping address. Check the address straight away. If the flat number, street or PIN code is wrong, tell us within <strong>4 hours</strong> at <code className={CODE}>juztmirrors@gmail.com</code>, before the order goes into processing.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Standard in-stock mirrors</strong> (convex mirrors and core acrylic silhouettes): processed, inspected and packed within <strong>1 to 2 business days</strong>, Monday to Saturday, excluding public holidays.
            </li>
            <li>
              <strong>Custom and personalised mirrors:</strong> cut, beveled and cured for backing within <strong>3 to 5 business days</strong> before dispatch.
            </li>
          </ul>
          <p>
            When your order is handed to the courier, you&apos;ll get a dispatch notification with the courier name, the AWB (air waybill) number and a tracking link.
          </p>
        </section>

        {/* 2 */}
        <section id="couriers" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>2. Couriers, Coverage & Delivery Times</h2>
          <p>
            We ship only with certified, trackable courier partners that handle fragile, bulky parcels, including <strong>Delhivery, Bluedart Express, DTDC, Xpressbees and Shiprocket</strong>. We never send mirrors through untracked postal services.
          </p>
          <p>
            We deliver to more than 19,000 PIN codes across India. If a courier classes your PIN code as an out-of-delivery area, our concierge team will contact you to find an alternative.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse border border-[#C9C4B5]/60 text-left">
              <thead>
                <tr className="bg-[#EDEBDD] text-[#1B1717] font-semibold">
                  <th className={TH}>Destination</th>
                  <th className={TH}>Examples</th>
                  <th className={TH}>Estimated transit</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={`${TD} font-medium`}>Metro cities</td>
                  <td className={TD}>Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, Kolkata, Pune</td>
                  <td className={`${TD} font-semibold text-[#810100]`}>2 to 4 business days</td>
                </tr>
                <tr className="bg-[#EDEBDD]/40">
                  <td className={`${TD} font-medium`}>Tier-2 and Tier-3 cities</td>
                  <td className={TD}>State capitals and major commercial hubs</td>
                  <td className={TD}>4 to 6 business days</td>
                </tr>
                <tr>
                  <td className={`${TD} font-medium`}>North-East and remote areas</td>
                  <td className={TD}>Jammu &amp; Kashmir, Ladakh, Assam, Meghalaya, remote hill stations</td>
                  <td className={TD}>6 to 9 business days</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-neutral-500 italic">
            We don&apos;t ship outside India through the online store yet. International custom commissions can be arranged through our concierge team.
          </p>
        </section>

        {/* 3 */}
        <section id="fees" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>3. Shipping Fees & Free Shipping</h2>
          <p>
            Shipping is calculated at checkout from your PIN code and the package&apos;s volumetric weight:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Standard pan-India surface express: <strong>[₹149 to ₹299]</strong> for orders below the free shipping threshold.</li>
            <li>Large convex mirror crates (over 24 inches across): volumetric handling charges may apply. They are itemised before you pay.</li>
          </ul>
          <div className="p-4 rounded-xl bg-[#EDEBDD] border border-[#810100]/40 text-xs sm:text-sm text-[#1B1717] space-y-1">
            <span className="font-semibold block uppercase tracking-wider text-[11px] text-[#810100]">Free shipping</span>
            <p className="text-[#5D5552]">
              Prepaid orders above <strong>[₹1,999]</strong> ship free to any serviceable PIN code in India. During some promotions, free shipping applies to the whole catalogue, as shown in the site banner.
            </p>
          </div>
        </section>

        {/* 4 */}
        <section id="tracking" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>4. Tracking, Delivery Attempts & Returns to Origin</h2>
          <p>
            Tracking updates appear within 12 hours of your parcel being scanned at our hub. If there&apos;s no movement for more than 48 consecutive business hours, contact our logistics concierge and we&apos;ll investigate.
          </p>
          <p>
            Couriers make up to <strong>three consecutive delivery attempts</strong>, calling the phone number you gave at checkout. To reschedule, use the courier&apos;s tracking page, or tell them a security desk or neighbour can accept the parcel.
          </p>
          <p>
            If an address is incomplete or wrong, the delivery can fail, and we can&apos;t be held responsible for that. Re-routing a parcel after dispatch costs <strong>[₹200]</strong> in re-manifesting charges. If a parcel comes back to us after repeated attempts, a refusal or a wrong address, we&apos;ll contact you to re-ship it. Re-shipping needs payment of the return and re-dispatch courier charges. Alternatively, we refund the order minus the two-way courier costs.
          </p>
        </section>

        {/* 5 */}
        <section id="damage-loss" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>5. Damaged, Lost & Delayed Shipments</h2>
          <p>If a crate arrives crushed, wet, pierced or badly damaged, you can:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Refuse delivery and write <em>&ldquo;Refused due to severe box damage&rdquo;</em> on the courier&apos;s delivery sheet.</li>
            <li>Or accept it and film the outer box before opening, then check the mirror inside.</li>
            <li>Tell us within <strong>48 hours</strong> at <code className={CODE}>juztmirrors@gmail.com</code>. This triggers our 100% transit guarantee and a replacement.</li>
          </ul>
          <p>
            If a parcel shows no courier scans for <strong>seven business days</strong>, we open a formal trace with the courier. If the courier confirms the parcel is lost, we send a replacement at no cost or refund you in full, whichever you prefer.
          </p>
          <p>
            Delivery times are estimates. Delays can happen because of weather such as monsoon flooding or cyclones, bandhs, state border checks, strikes or public holidays. When a delay happens, we&apos;ll tell you.
          </p>
        </section>

        {/* 6 */}
        <section id="packaging" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>6. Fragile Packaging Standards</h2>
          <p>Every mirror is packed in five layers to protect it in transit:</p>
          <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm">
            <li><strong>Surface protective film:</strong> stops dust and micro-scratches on the mirror face.</li>
            <li><strong>Foam edge protectors:</strong> rigid corners that cushion every edge.</li>
            <li><strong>Bubble wrap:</strong> multi-layer air cushioning.</li>
            <li><strong>Corrugated outer carton:</strong> 5-ply or 7-ply virgin kraft.</li>
            <li><strong>Wooden frame or honeycomb stiffener:</strong> rigid bracing for any mirror over 24 inches.</li>
          </ol>
        </section>

        {/* 7 */}
        <section id="support" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>7. Shipping Support</h2>
          <p>
            For delivery escalations, tracking problems or address changes, contact our logistics desk:
          </p>
          <div className="p-4 rounded-xl bg-[#EDEBDD] border border-[#C9C4B5]/70 text-xs sm:text-sm space-y-1 text-[#1B1717]">
            <p><strong className="text-[#1B1717]">Email:</strong> <code className={CODE}>juztmirrors@gmail.com</code> (subject: &ldquo;Shipping escalation, order ID&rdquo;)</p>
            <p><strong className="text-[#1B1717]">WhatsApp:</strong> <code className={CODE}>+91 94425 63731 / +91 95666 85399</code> (Mon–Sat, 10 AM – 7 PM IST)</p>
          </div>
        </section>
      </div>
      <section className="space-y-3">
        <h2 className={H2}>Delivery and packaging</h2>
        <p>Check dispatch times and packaging information above. For help with a shipment, include your order number. <a href="/contact" className="underline">Contact JuztMirrors</a></p>
      </section>
    </LegalPageLayout>
  );
}
