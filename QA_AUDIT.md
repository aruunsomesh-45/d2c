# QA Architecture & Security Audit — Just Mirrors

## 1. Architecture Overview
- **Frontend:** Next.js 16.4.6 (App Router, Turbopack), React 19.3, Tailwind CSS v4, GSAP, Lenis.
- **Backend / Serverless:** Next.js Route Handlers under `src/app/api/**` deployed on Vercel (`https://www.juztmirrors.in`).
- **Commerce & Persistence:** Shopify Storefront API (cart, products, collections) & Shopify Admin API (order creation, customer/enquiry persistence, order lookup).
- **Payments:** Razorpay (Magic Checkout / Standard Checkout) with server-side order creation (`/api/razorpay/order`), signature + amount verification (`/api/razorpay/verify`), and webhook reconciliation (`/api/webhooks/razorpay`).
- **Shipping & Tracking:** Delhivery tracking integration (`/api/track`, `/api/track/order`) and OpenStreetMap/Nominatim geocoding (`/api/track/map`).
- **Invoicing:** Scoped-token protected invoice API (`/api/invoice/[invoiceId]`, `/api/invoice/[invoiceId]/download`) triggered via Shopify `orders/paid` webhook (`/api/webhooks/shopify/orders/paid`).
- **Testing Framework:** Vitest (`v3.2.7`) with 33 test files (344 unit & mocked integration tests).

## 2. Trust Boundaries & Security Controls
- **Razorpay Verify & Webhook:** Backend verifies HMAC-SHA256 signatures using `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` against the raw request body. `fulfilPaidPayment()` fetches authoritative payment/order status from Razorpay and matches captured amount against the Shopify cart total before creating a Shopify order with an idempotency key.
- **Shopify Webhook:** `orders/paid` and `refunds/create` fail closed (`503`) if `SHOPIFY_WEBHOOK_SECRET` is missing, and reject invalid HMAC signatures (`401`).
- **Invoice Access:** Protected by `verifyInvoiceAccessToken(token, invoiceId)` (`403` on missing/invalid token).
- **Public Endpoints:** `/api/track`, `/api/track/map`, `/api/track/order`, `/api/contact`, `/api/enquiry` enforce per-IP rate limiting and strict input validation; contact/enquiry routes include honeypot fields.
