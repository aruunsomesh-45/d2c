import { pageMetadata } from "@/lib/seo/pages";
import { Metadata } from "next";
import { PolicyLayout as LegalPageLayout, TocItem } from "@/components/policies/PolicyLayout";

export const metadata: Metadata = pageMetadata("/pages/privacy-policy");

const TOC: TocItem[] = [
  { id: "introduction", title: "1. Scope & Applicable Laws" },
  { id: "information-collected", title: "2. Information We Collect" },
  { id: "payments-cookies", title: "3. Payments, Cookies & Analytics" },
  { id: "how-we-use", title: "4. How We Use & Share Your Data" },
  { id: "security-retention", title: "5. Security, Retention & Transfers" },
  { id: "your-rights", title: "6. Your Rights & Choices" },
  { id: "grievance-redressal", title: "7. Grievance Officer & Policy Updates" },
];

const H2 = "text-xl sm:text-2xl font-serif font-normal text-[#1B1717] border-b border-[#C9C4B5]/60 pb-2";
const CODE = "bg-[#EDEBDD] text-[#810100] px-1.5 py-0.5 rounded-xs";

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy policy"
      subtitle="How JuztMirrors collects, uses and protects your personal data across our storefront, our Shopify commerce backend and our fulfilment systems in India."
      effectiveDate="November 1, 2026"
      lastUpdated="November 8, 2026"
      toc={TOC}
    >
      <div className="space-y-10 text-[#1B1717] leading-relaxed text-sm sm:text-base font-sans">
        {/* 1 */}
        <section id="introduction" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>1. Scope & Applicable Laws</h2>
          <p>
            Welcome to <strong>JuztMirrors</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;). This policy covers personal data processed through <code className={CODE}>juztmirrors.in</code>, our customer service channels, and our studio in Chennai, India. It is written to comply with the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong>, the <strong>Information Technology Act, 2000</strong>, the <strong>SPDI Rules, 2011</strong>, and the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>.
          </p>
          <div className="p-4 rounded-xl bg-[#EDEBDD] border border-[#810100]/30 text-xs sm:text-sm text-[#1B1717] space-y-1">
            <span className="font-semibold block uppercase tracking-wider text-[11px] text-[#810100]">How our store is built</span>
            <p className="text-[#5D5552]">
              Browsing happens on our Next.js storefront. Cart, tax, checkout and order records are handled by Shopify&apos;s Storefront and Admin APIs.
            </p>
          </div>
        </section>

        {/* 2 */}
        <section id="information-collected" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>2. Information We Collect</h2>
          <p>We collect information in three ways: when you give it to us, when you check out, and automatically when you browse.</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Identity and contact details:</strong> name, billing and shipping address, mobile number and email address.</li>
            <li><strong>Custom commission details:</strong> dimensions, text for engravings, uploaded vector outlines, room photos and design preferences.</li>
            <li><strong>Correspondence:</strong> messages sent through our concierge form, email or WhatsApp.</li>
            <li>When you click Generate Mirror, we use the public profile photo or the photo you upload to create your mockup. We save the artwork privately in Shopify and record your Instagram ID, link and design ID in Google Sheets, even if you don’t buy. We use the design ID to match the artwork to your order.</li>
            <li><strong>Order history:</strong> products bought, options chosen (diameter, thickness, rim colour), order value, invoice numbers and delivery records.</li>
            <li><strong>Checkout details:</strong> the delivery address with PIN code, a mobile number for courier updates, delivery instructions, and your GSTIN if you ask for a business invoice.</li>
            <li><strong>Automatic technical data:</strong> IP address, approximate city and state, browser and device details, pages viewed and referring sites. This keeps the site running and blocks bots.</li>
          </ul>
          <p>
            You can check out as a guest. If customer accounts are introduced, passwords and saved profiles will be stored by Shopify&apos;s encrypted customer system, and you can ask us to change or delete your profile at any time.
          </p>
        </section>

        {/* 3 */}
        <section id="payments-cookies" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>3. Payments, Cookies & Analytics</h2>
          <div className="p-4 rounded-xl bg-[#EDEBDD] border border-[#C9C4B5]/70 text-xs sm:text-sm text-[#1B1717] space-y-2">
            <p className="font-semibold text-[#810100]">We don&apos;t store card details.</p>
            <p className="text-[#5D5552]">
              JuztMirrors never collects, sees or stores card numbers, CVV codes, UPI PINs or net banking passwords on our servers.
            </p>
          </div>
          <p>
            Payments are processed by <strong>Razorpay</strong> (Razorpay Software Private Limited), a <strong>PCI-DSS Level 1</strong> certified gateway, through Shopify checkout. Your payment data travels over TLS 1.3 directly to the gateway. We receive only the payment status, the gateway reference, the payment method type (UPI, card or net banking) and the last four digits of the card, for invoice matching. Saved-card transactions follow the RBI tokenisation rules.
          </p>
          <p>We use the following types of cookies.</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Strictly necessary:</strong> keep your cart, your session and checkout working.</li>
            <li><strong>Functional:</strong> remember preferences such as reduced motion or dismissed pop-ups.</li>
            <li><strong>Analytics:</strong> anonymous traffic measurement, used to check page speed.</li>
            <li><strong>Optional advertising cookies</strong> allow Meta Pixel to share page URLs, browser identifiers and page views with Meta to measure ads. When enabled, you can change your choice on this page. Declining does not affect checkout.</li>
          </ul>
          <p>
            You can turn cookies off in your browser, but this will break the cart and checkout.
          </p>
        </section>

        {/* 4 */}
        <section id="how-we-use" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>4. How We Use & Share Your Data</h2>
          <p>We use personal data only for these purposes:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Making, packing and delivering your mirror orders, and sending order, invoice and tracking updates by SMS, WhatsApp or email.</li>
            <li>Reviewing custom commission designs for workshop feasibility.</li>
            <li>Honouring our 100% transit guarantee and sending replacements.</li>
            <li>Meeting accounting and tax obligations under the CGST Act, 2017.</li>
          </ul>
          <p>
            <strong>We don&apos;t sell, rent or trade your personal data</strong>, and we don&apos;t share it with data brokers or ad networks. We share it only with:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Service providers</strong> who process data for us: Shopify (product catalogue, orders and checkout), Razorpay (payments) and Vercel (hosting). Each acts under a data processing agreement.
            </li>
            <li><strong>Couriers</strong> (<strong>Delhivery, Bluedart, DTDC, Xpressbees, and Shiprocket</strong>) that receive your name, shipping address and phone number to deliver your order.</li>
            <li><strong>Authorities and advisors</strong> where the law requires it, and our accountants and lawyers under confidentiality.</li>
          </ul>
          <p>
            We send marketing emails and offers only with your clear consent, such as a newsletter sign-up or an opt-in tick box.
          </p>
        </section>

        {/* 5 */}
        <section id="security-retention" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>5. Security, Retention & Transfers</h2>
          <p>
            We use reasonable security measures, as required by Rule 8 of the SPDI Rules, 2011 and Section 8(5) of the DPDP Act, 2023. These include TLS 1.3 encryption across the site, access to order records limited to authorised staff, and a web application firewall with DDoS protection.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Invoices and payment records:</strong> kept for <strong>8 years</strong>, as required by the Companies Act, 2013 and Section 36 of the CGST Act, 2017.</li>
            <li><strong>Enquiries and custom design files:</strong> kept for <strong>18 months</strong> to support re-orders and warranty checks, then archived or deleted.</li>
          </ul>
          <p>
            Our business is based in India, but Shopify and Vercel store data on servers in the United States, Canada and the European Union. Any such transfer follows Section 16 of the DPDP Act, 2023 and the contracts we have with those providers.
          </p>
        </section>

        {/* 6 */}
        <section id="your-rights" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>6. Your Rights & Choices</h2>
          <p>Under the DPDP Act, 2023 you have the right to:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Access</strong> a summary of the personal data we hold and who we share it with.</li>
            <li><strong>Correct</strong> inaccurate or incomplete data, or ask us to <strong>erase</strong> data we no longer need.</li>
            <li><strong>Complain</strong> to our Grievance Officer about how your data is handled.</li>
            <li><strong>Nominate</strong> someone to exercise your rights if you die or can&apos;t act for yourself.</li>
          </ul>
          <p>
            To use these rights, email <code className={CODE}>juztmirrors@gmail.com</code> with the subject <em>&ldquo;Data Principal Rights Request&rdquo;</em>. We verify your identity and reply within 30 calendar days. To stop marketing emails, use the unsubscribe link in any email, or write to <code className={CODE}>juztmirrors@gmail.com</code>. We act on unsubscribe requests within 48 business hours. You can&apos;t opt out of emails about an active order.
          </p>
          <p>
            Our site is for adults who can enter contracts under the Indian Contract Act, 1872. We don&apos;t knowingly collect data from anyone under 18 without verifiable parental consent under Section 9 of the DPDP Act. If you think a minor has given us data, tell us at <code className={CODE}>juztmirrors@gmail.com</code> and we&apos;ll delete it. Our site links to third-party sites such as Instagram and courier tracking pages. We aren&apos;t responsible for their privacy practices.
          </p>
        </section>

        {/* 7 */}
        <section id="grievance-redressal" className="scroll-mt-24 space-y-3">
          <h2 className={H2}>7. Grievance Officer & Policy Updates</h2>
          <p>
            Under Rule 5(3)(b) of the Consumer Protection (E-Commerce) Rules, 2020 and the DPDP Act, 2023, our Grievance Redressal Officer is:
          </p>
          <div className="p-6 rounded-xl bg-[#EDEBDD] border-2 border-[#810100]/40 text-xs sm:text-sm space-y-2.5 shadow-xs">
            <p><strong className="text-[#1B1717]">Company:</strong> JuztMirrors E-Commerce Private Limited</p>
            <p><strong className="text-[#1B1717]">Grievance Officer:</strong> Grievance Redressal Officer, Compliance Department</p>
            <p><strong className="text-[#1B1717]">Email:</strong> <code className="bg-[#F5F3E9] text-[#810100] px-1.5 py-0.5 rounded-xs font-mono">juztmirrors@gmail.com</code></p>
            <p><strong className="text-[#1B1717]">Address:</strong> EA Chambers, 7th Floor, Express Avenue Chamber 2 (No. 49/50L), Whites Road, Express Estate, Royapettah, Chennai, Tamil Nadu 600014</p>
            <p><strong className="text-[#1B1717]">Hours:</strong> Monday to Saturday, 10:00 AM – 7:00 PM IST</p>
            <p><strong className="text-[#1B1717]">Response time:</strong> acknowledgement within <strong className="text-[#810100]">48 hours</strong>, and resolution within <strong className="text-[#810100]">one month</strong>.</p>
          </div>
          <p>
            We may update this policy when our operations or the law change. The &ldquo;Last Updated&rdquo; date at the top shows the latest version. Continuing to use the site means you accept the updated policy.
          </p>
        </section>
      </div>
      <section className="space-y-3">
        <h2 className={H2}>How to change advertising preferences</h2>
        <p>When advertising is enabled, use the advertising cookie controls on this page to allow or decline Meta Pixel. For other privacy requests, contact the team. <a href="/contact" className="underline">Contact JuztMirrors</a></p>
      </section>
    </LegalPageLayout>
  );
}
