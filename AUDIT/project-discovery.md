# Project discovery

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP (SplitText, CustomEase, ScrollTrigger), Lenis, lucide-react. Tests: Vitest 3. Dev server on port 3000.

**Storefront data:** Shopify Storefront API (products, collections, cart, checkout URL), read through `src/lib/shopify/`. Admin API access is server-only (`SHOPIFY_ADMIN_ACCESS_TOKEN`).

**Two checkout paths exist in the code:**
1. Shopify checkout: `/api/checkout` creates a Shopify cart and returns its `checkoutUrl`.
2. Custom Razorpay checkout: `/checkout` page, `/api/razorpay/order` (creates a Razorpay order; amount from the Shopify cart total) and `/api/razorpay/verify` (HMAC signature check). This path does **not** create a Shopify order.

**Other integrations:**
- Shopify Admin API: customer upsert and enquiry metaobjects (`src/lib/enquiry/shopifyLead.ts`), product pull (`scripts/pull-shopify-products.mjs`), metaobject definition setup (`scripts/create-enquiry-definition.mjs`).
- Shopify webhook: `/api/webhooks/shopify/orders/paid` (HMAC verified; refunds create credit notes).
- Invoices: `/invoice/[invoiceId]`, token-protected (`src/lib/invoice/security.ts`).
- Contact form `/api/contact`; product reviews `/api/reviews`; ISR revalidation `/api/revalidate` (secret token).
- Enquiry form `/api/enquiry`: rate limit, honeypot, validation, Shopify customer and metaobject writes.

**Pages:** `/`, `/collections/[handle]`, `/products/[handle]`, `/checkout`, `/contact`, `/order-confirmation`, `/invoice/[invoiceId]`, `/pages/*` (four policy pages), `/dev/products` (404 in production).

**Environment variables (names only):** NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN, NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN, NEXT_PUBLIC_SHOPIFY_API_VERSION, SHOPIFY_ADMIN_ACCESS_TOKEN, SHOPIFY_WEBHOOK_SECRET, SHOPIFY_STORE_FOR_PULL, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, INVOICE_SECURITY_SECRET, REVALIDATION_SECRET_TOKEN, CONTACT_NOTIFICATION_EMAIL.

**Source size:** 105 files under `src`.

**Deployment:** no Vercel, Netlify, Docker or GitHub Actions config is in the repo. The hosting target is not defined in the project.

**Git:** `.env*.local` is ignored; `.env.example` is tracked (placeholders only). The Storefront token was once committed as a fallback literal in `src/lib/shopify/client.ts`. It's removed from the code, but it remains in git history.
