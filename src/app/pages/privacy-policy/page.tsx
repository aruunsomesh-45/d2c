import { Metadata } from "next";
import { LegalPageLayout, TocItem } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy — JuztMirrors",
  description:
    "Official Privacy Policy of JuztMirrors detailing the collection, processing, and protection of personal data in compliance with the Digital Personal Data Protection Act, 2023 and Indian E-Commerce Rules.",
  alternates: {
    canonical: "/pages/privacy-policy",
  },
};

const TOC: TocItem[] = [
  { id: "introduction", title: "1. Introduction & Scope" },
  { id: "personal-data", title: "2. Personal Information Collected" },
  { id: "checkout-data", title: "3. Information Collected During Checkout" },
  { id: "account-data", title: "4. Customer Account Information" },
  { id: "payment-processing", title: "5. Payment Information & Gateways" },
  { id: "automatic-collection", title: "6. Automatically Collected Data" },
  { id: "cookies-tracking", title: "7. Cookies & Tracking Technologies" },
  { id: "shopify-integrations", title: "8. Shopify & Third-Party Infrastructure" },
  { id: "data-utilization", title: "9. How Customer Information Is Used" },
  { id: "marketing-comms", title: "10. Marketing & Promotional Communications" },
  { id: "data-disclosure", title: "11. Data Sharing & Third-Party Disclosure" },
  { id: "data-security", title: "12. Data Security & Storage Architecture" },
  { id: "data-retention", title: "13. Data Retention Period" },
  { id: "privacy-rights", title: "14. Customer Privacy Rights (DPDP Act 2023)" },
  { id: "children-privacy", title: "15. Children's Privacy" },
  { id: "external-links", title: "16. Third-Party Websites & External Links" },
  { id: "international-transfers", title: "17. Cross-Border & Cloud Data Transfers" },
  { id: "policy-modifications", title: "18. Modifications to This Policy" },
  { id: "grievance-redressal", title: "19. Contact & Grievance Redressal Mechanism" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      subtitle="How JuztMirrors collects, uses, safeguards, and respects your personal data across our headless storefront, Shopify commerce backend, and fulfillment systems in India."
      effectiveDate="November 1, 2026"
      lastUpdated="November 8, 2026"
      toc={TOC}
    >
      <div className="space-y-10 text-neutral-800 leading-relaxed text-sm sm:text-base">
        {/* Section 1 */}
        <section id="introduction" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            1. Introduction & Scope
          </h2>
          <p>
            Welcome to <strong>JuztMirrors</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;, or the &ldquo;Company&rdquo;). This Privacy Policy applies to personal data processed through our website <code>juztmirrors.com</code>, our custom headless Next.js digital storefront, our Shopify-hosted commerce infrastructure, customer service channels, and physical studio workshops located in Bengaluru, India.
          </p>
          <p>
            This document outlines our policies regarding the collection, processing, transfer, storage, and erasure of personal data under the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong>, the <strong>Information Technology Act, 2000</strong>, the <strong>Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 (SPDI Rules)</strong>, and the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>.
          </p>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-amber-900 space-y-1">
            <span className="font-semibold block uppercase tracking-wider text-[11px]">Notice of Independent Headless Architecture</span>
            <p>
              JuztMirrors operates a headless storefront architecture. Browsing and discovery occur on an edge-optimized Next.js frontend, while cart validation, tax calculation, checkout sessions, and order records are secured and managed via the Shopify Storefront and Admin APIs.
            </p>
          </div>
        </section>

        {/* Section 2 */}
        <section id="personal-data" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            2. Personal Information Collected
          </h2>
          <p>
            We collect personal information directly from you when you interact with our storefront, place orders, commission custom acrylic silhouettes, or communicate with our studio concierge desk:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Identity & Contact Details:</strong> Full name, billing address, shipping address, telephone/mobile number, and email address.</li>
            <li><strong>Custom Commission Data:</strong> Specifications, dimensions, mirror typography text, uploaded vector outlines, room mounting photographs, and design preferences.</li>
            <li><strong>Customer Correspondence:</strong> Records of communications initiated through our web concierge form, direct email, or official WhatsApp business channel.</li>
            <li><strong>Purchase History:</strong> Records of mirror products purchased, variant selections (diameter, acrylic thickness, rim color), order value, invoice numbers, and transit records.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section id="checkout-data" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            3. Information Collected During Checkout
          </h2>
          <p>
            When initiating checkout from your cart, you are securely redirected to our Shopify-hosted checkout endpoint. To execute your contract of sale, the following mandatory data points are gathered:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Recipient name and complete physical shipping address with PIN code.</li>
            <li>Mobile phone number required for courier dispatch notifications, delivery address verification, and Real-Time OTP handoff.</li>
            <li>State and GST identification number (GSTIN), where business invoicing is requested.</li>
            <li>Optional delivery instructions (e.g. gate codes, service lift access for large convex mirror crates).</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section id="account-data" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            4. Customer Account Information
          </h2>
          <p>
            JuztMirrors provides a frictionless guest checkout experience by default. If customer accounts are created or authenticated in future platform releases, account credentials (encrypted passwords, saved shipping profiles, past order archives) are managed securely within Shopify&rsquo;s encrypted customer authentication ecosystem. You maintain the right to request deletion or modification of saved profiles at any time.
          </p>
        </section>

        {/* Section 5 */}
        <section id="payment-processing" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            5. Payment Information & Payment Processors
          </h2>
          <div className="p-4 rounded-xl bg-neutral-100 border border-neutral-200 text-xs sm:text-sm text-neutral-800 space-y-2">
            <p className="font-semibold text-neutral-900">
              Zero Raw Card Storage Policy:
            </p>
            <p>
              JuztMirrors does <strong>NOT</strong> collect, view, process, or store credit card numbers, debit card numbers, CVV codes, UPI PINs, or net banking credentials on our web servers.
            </p>
          </div>
          <p>
            Payments are securely handled via certified, <strong>PCI-DSS Level 1 compliant</strong> third-party payment gateways—primarily <strong>Razorpay</strong> (Razorpay Software Private Limited) integrated natively into Shopify-hosted checkout. When completing a transaction:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Payment data is encrypted using Transport Layer Security (TLS 1.3) protocols directly between your browser and the payment gateway.</li>
            <li>Tokenization standards mandated by the Reserve Bank of India (RBI) are strictly enforced for recurring or saved card transactions.</li>
            <li>We receive only transaction confirmation status, gateway payment reference IDs, payment method category (UPI, Card, Net Banking), and masked card identifiers (last 4 digits) for invoice reconciliation.</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section id="automatic-collection" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            6. Automatically Collected Information
          </h2>
          <p>
            When browsing our storefront, technical diagnostic telemetry is recorded automatically to maintain service stability and prevent fraudulent bot interactions:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Internet Protocol (IP) address and approximate geographic location (city and state level).</li>
            <li>Browser user agent, browser version, operating system, and hardware display specifications.</li>
            <li>Uniform Resource Identifiers (URIs) accessed, page render times, and referring websites.</li>
          </ul>
        </section>

        {/* Section 7 */}
        <section id="cookies-tracking" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            7. Cookies & Tracking Technologies
          </h2>
          <p>
            Our headless storefront and Shopify backend deploy minimal, strictly necessary cookies and browser storage tokens:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Strictly Necessary Cookies:</strong> Maintain your active shopping cart contents, session continuity across page reloads, and secure authentication tokens.</li>
            <li><strong>Functional Storage:</strong> Local storage parameters for your accessibility preferences (e.g. reduced-motion toggles, lead capture dismissals).</li>
            <li><strong>Analytics Cookies:</strong> Aggregated, pseudonymized traffic measurement cookies to evaluate product page load performance.</li>
          </ul>
          <p>
            You may disable cookies via your browser settings. However, disabling session cookies will impair essential commerce functions such as cart persistence and checkout handoff.
          </p>
        </section>

        {/* Section 8 */}
        <section id="shopify-integrations" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            8. Shopify & Third-Party Integrations
          </h2>
          <p>
            Our e-commerce infrastructure relies on enterprise platform providers who act as Data Processors under the DPDP Act, 2023:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Shopify Inc. & Shopify Commerce India Private Limited:</strong> Provides our centralized product catalog, database of record, order management system, and checkout engine. Shopify processes customer data under its comprehensive Data Processing Addendum.
            </li>
            <li>
              <strong>Razorpay Software Private Limited:</strong> Processes electronic payments (UPI, credit/debit cards, Net Banking, EMI) under RBI compliance mandates and PCI-DSS certification.
            </li>
            <li>
              <strong>Vercel Inc.:</strong> Edge cloud hosting provider executing our Next.js frontend code and caching static assets.
            </li>
          </ul>
        </section>

        {/* Section 9 */}
        <section id="data-utilization" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            9. How Customer Information Is Used
          </h2>
          <p>We process personal data only for legitimate, specified business purposes:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Fulfilling, precision-cutting, packaging, and dispatching your mirror orders.</li>
            <li>Providing order confirmations, electronic tax invoices, and real-time courier tracking updates via SMS, WhatsApp, or email.</li>
            <li>Assessing and reviewing custom commission designs against workshop feasibility standards.</li>
            <li>Executing our <strong>100% Transit Guarantee</strong> and processing free replacement shipments in case of verified transit damage.</li>
            <li>Complying with statutory accounting and tax obligations under the Central Goods and Services Tax (CGST) Act, 2017.</li>
          </ul>
        </section>

        {/* Section 10 */}
        <section id="marketing-comms" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            10. Marketing Communications
          </h2>
          <p>
            We send promotional newsletters, limited-edition drop previews, and studio club discounts only where you have provided express, affirmative consent (e.g. subscribing via the footer newsletter module or opt-in checkboxes).
          </p>
          <p>
            You can revoke your consent and unsubscribe at any time by clicking the &ldquo;Unsubscribe&rdquo; link embedded in the footer of every promotional email or by contacting <code>concierge@juztmirrors.com</code>. We process unsubscribe requests within 48 business hours. Operational emails regarding active orders cannot be opted out of.
          </p>
        </section>

        {/* Section 11 */}
        <section id="data-disclosure" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            11. Data Sharing & Third-Party Disclosure
          </h2>
          <p>
            <strong>We do not sell, rent, trade, or monetize your personal information to data brokers or advertising aggregators.</strong> We disclose personal information strictly to authorized third parties essential for fulfillment:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Domestic Courier & Logistics Partners:</strong> Handing over recipient name, physical shipping address, and phone number to licensed Indian couriers ([Delhivery / Bluedart / DTDC / Xpressbees / Shiprocket]) for physical last-mile delivery.</li>
            <li><strong>Statutory Authorities:</strong> When compelled by valid legal process, judicial order, court summons, or regulatory inspection under Indian law.</li>
            <li><strong>Professional Advisors:</strong> Chartered accountants, auditors, and legal counsel bound by strict professional confidentiality covenants.</li>
          </ul>
        </section>

        {/* Section 12 */}
        <section id="data-security" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            12. Data Security & Storage Architecture
          </h2>
          <p>
            In compliance with Rule 8 of the Information Technology (SPDI) Rules, 2011 and Section 8(5) of the DPDP Act, 2023, we deploy reasonable technical and organizational security measures:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>End-to-end TLS 1.3 cryptographic protocols across the entire digital storefront.</li>
            <li>Role-based access controls restricting backend order databases strictly to vetted studio personnel on a need-to-know basis.</li>
            <li>Automated threat monitoring, web application firewall (WAF) filtering, and DDoS mitigation.</li>
          </ul>
        </section>

        {/* Section 13 */}
        <section id="data-retention" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            13. Data Retention Period
          </h2>
          <p>
            We retain personal information only for as long as necessary to fulfill the purposes for which it was collected, or as mandated by statutory retention requirements under Indian law:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Tax & Transaction Records:</strong> Invoices, payment confirmations, and sales registers are retained for a statutory period of <strong>8 years</strong> under the Companies Act, 2013 and Section 36 of the CGST Act, 2017.</li>
            <li><strong>Customer Inquiries & Custom Artwork:</strong> Design files and concierge messages are retained for <strong>18 months</strong> to facilitate re-orders and warranty verifications, after which they are archived or permanently erased.</li>
          </ul>
        </section>

        {/* Section 14 */}
        <section id="privacy-rights" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            14. Customer Privacy Rights (DPDP Act, 2023)
          </h2>
          <p>
            Under Chapter III of the Digital Personal Data Protection Act, 2023, individuals (&ldquo;Data Principals&rdquo;) possess statutory rights regarding their personal data:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Right to Access Information:</strong> You may request a summary of your personal data processed by us and the identities of data fiduciaries or processors with whom your data has been shared.</li>
            <li><strong>Right to Correction & Erasure:</strong> You may request correction of inaccurate or outdated data, completion of incomplete data, or erasure of personal data that is no longer required for statutory or contractual purposes.</li>
            <li><strong>Right of Grievance Redressal:</strong> You have the right to register a grievance with our designated Grievance Officer regarding the handling of your data.</li>
            <li><strong>Right to Nominate:</strong> You have the right to nominate another individual to exercise your privacy rights in the event of death or incapacity.</li>
          </ul>
          <p>
            To exercise any of these rights, email <code>grievance@juztmirrors.com</code> with the subject line <em>&ldquo;Data Principal Rights Request&rdquo;</em>. We verify identity and respond within thirty (30) calendar days.
          </p>
        </section>

        {/* Section 15 */}
        <section id="children-privacy" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            15. Children&rsquo;s Privacy
          </h2>
          <p>
            Our storefront is engineered for adult consumers capable of entering into legally binding contracts under the Indian Contract Act, 1872. We do not knowingly process personal data belonging to children under the age of 18 without verifiable parental consent in accordance with Section 9 of the DPDP Act, 2023. If you believe a minor has provided data without consent, notify us immediately at <code>concierge@juztmirrors.com</code> for prompt deletion.
          </p>
        </section>

        {/* Section 16 */}
        <section id="external-links" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            16. Third-Party Websites & External Links
          </h2>
          <p>
            Our storefront may contain hyperlinks to third-party services (such as our official Instagram profile, courier tracking portals, or payment gateway domains). We do not control and are not responsible for the privacy practices of external web destinations. We encourage you to review their respective privacy notices upon leaving our domain.
          </p>
        </section>

        {/* Section 17 */}
        <section id="international-transfers" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            17. Cross-Border & Cloud Data Transfers
          </h2>
          <p>
            While our business is operated and headquartered in India, our technology partners (Shopify Inc. and Vercel Inc.) maintain redundant distributed cloud infrastructure across secure data centers located in the United States, Canada, and the European Union.
          </p>
          <p>
            Any cross-border transfer of data is executed strictly in compliance with Section 16 of the DPDP Act, 2023, subject to government-notified transfer restrictions and rigorous contractual data protection agreements.
          </p>
        </section>

        {/* Section 18 */}
        <section id="policy-modifications" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            18. Modifications to This Privacy Policy
          </h2>
          <p>
            We may periodically update this Privacy Policy to reflect changes in our studio operations, technological infrastructure, or statutory notifications issued under the DPDP Act Rules. The &ldquo;Last Updated&rdquo; date at the top of this document indicates the latest revision. Continued usage of our website constitutes your acknowledgment of the amended terms.
          </p>
        </section>

        {/* Section 19 */}
        <section id="grievance-redressal" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl sm:text-2xl font-serif font-normal text-neutral-900 border-b border-neutral-200 pb-2">
            19. Contact & Grievance Redressal Mechanism
          </h2>
          <p>
            In compliance with Rule 5(3)(b) of the Consumer Protection (E-Commerce) Rules, 2020 and the Digital Personal Data Protection Act, 2023, the details of our designated <strong>Grievance Redressal Officer</strong> are provided below:
          </p>

          <div className="p-5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs sm:text-sm space-y-2">
            <p><strong>Entity Name:</strong> [JuztMirrors E-Commerce Private Limited / Proprietary Legal Entity Name]</p>
            <p><strong>Designated Grievance Officer:</strong> [Name of Appointed Grievance Officer]</p>
            <p><strong>Official Grievance Email:</strong> <code>grievance@juztmirrors.com</code></p>
            <p><strong>Physical Office:</strong> Laser Craft Unit 4B, Industrial Estate, Bengaluru, Karnataka — 560001, India</p>
            <p><strong>Desk Operating Hours:</strong> Monday through Saturday, 10:00 AM – 7:00 PM IST</p>
            <p><strong>Statutory SLA:</strong> Acknowledgment within <strong>48 hours</strong>; complete resolution within <strong>one (1) month</strong> of receipt.</p>
          </div>
        </section>
      </div>
    </LegalPageLayout>
  );
}
