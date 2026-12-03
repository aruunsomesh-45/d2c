# Master Test Plan — Just Mirrors

## 1. Scope
End-to-end verification of the Just Mirrors storefront: product discovery, cart operations, checkout validation, Razorpay payment & webhook reconciliation, Shopify order creation, Delhivery tracking, and security controls.

## 2. Test Layers
- **Unit & Mocked Integration (Vitest):**
  - Cart & delivery charge calculations (`tests/checkout/delivery-charges.test.ts`, `tests/razorpay/line-items.test.ts`)
  - Input validation & edge cases (`tests/enquiry/validate.test.ts`, `tests/edge/edge-cases.test.ts`, `tests/checkout/payment-edges.test.ts`)
  - Razorpay signature, order, verify, and webhook flows (`tests/razorpay/payment.test.ts`, `tests/razorpay/routes.test.ts`, `tests/razorpay/go-live.test.ts`, `tests/payments/razorpay-webhook.test.ts`)
  - Shopify order creation & idempotency (`tests/checkout/shopify-order.test.ts`, `tests/checkout/fulfil.test.ts`)
  - Security & invoice isolation (`tests/security/invoice-security.test.ts`, `tests/security/webhook-route.test.ts`, `tests/security/audit-fixes.test.ts`)
  - Delhivery tracking & geocoding (`tests/delhivery/track.test.ts`, `tests/tracking/order-tracking.test.ts`, `tests/geo/geocode.test.ts`)
- **Live Sandbox Integration & E2E (Playwright):**
  - Requires `RAZORPAY_KEY_ID` (test mode), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SHOPIFY_ADMIN_ACCESS_TOKEN`, and `@playwright/test` installed.
