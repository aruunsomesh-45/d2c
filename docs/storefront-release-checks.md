# Storefront release checks

## Running the suite

Run `npm ci` and `npm run test:e2e` with Chrome installed. Playwright starts Next.js on port 3000 or reuses a running development server. Use `npm run verify` separately for TypeScript, Vitest and the production build. Browser failure screenshots are saved under test-results.

The browser checks use a fresh desktop or mobile Chrome context. Shopify catalog and order reads use the configured store. The order check expects the unfulfilled Shopify fixture #1005. Tracking uses the development fixture SFDEMO1043. These are independent checks. The browser intercepts coupon, lead, payment and verification submissions and blocks unhandled external writes. Passing these checks cannot establish that providers settled funds, appended rows or dispatched a parcel.

## Customer data

| Stage | Details | Destination |
| --- | --- | --- |
| Shopping | Product, variant, quantity and display price | Browser local storage under juztmirrors_cart |
| Magic Checkout | Contact name, phone, optional email and shipping address | Razorpay order customer_details and shipping_address |
| Checkout notes | Shopify cart reference and optional coupon code | Razorpay order notes |
| Captured, verified payment | Email when supplied, delivery name and phone, address used for shipping and billing, items, payment and order references | Shopify order created by the server |
| Contact, quote, newsletter and enquiry | Submitted fields, source and applicable voucher details | Google Sheets webhook and Shopify lead workflow, independently |
| Invoice generation | Buyer contact and addresses, items and amounts | Encrypted app-owned Shopify order metafield in production. PostgreSQL is optional. |

After capture and Shopify order creation, the signed Shopify paid-order event triggers a separate Sheets write. This requires a registered webhook and a compatible receiver. Shopify order creation does not explicitly upsert a customer profile. Check the order directly before assuming a separate customer profile exists. The storefront does not collect raw card numbers or CVVs in its own checkout form.

## Production setup

1. Leave DATABASE_URL unset to use Shopify in production. Set INVOICE_STORAGE=shopify for the same behavior during local development. Back up the stable INVOICE_SECURITY_SECRET securely and use the same value on all deployments. Replacing it will prevent decryption of existing records. Local invoice JSON is not imported automatically. Orders use invoice numbers derived from the Shopify order number. Credit notes use Shopify refund IDs. An external PostgreSQL database remains an optional alternative.
2. For an app-managed Shopify subscription, the server verifies the raw body with SHOPIFY_CLIENT_SECRET. A separate SHOPIFY_WEBHOOK_SECRET is also accepted for manually managed subscriptions. Use the correct key for the subscription source. Set NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN to the store's myshopify.com domain.
3. Configure the dedicated Sheets receiver by deploying scripts/paid-orders.gs as a separate Google Apps Script web app. Set script properties SHEET_ID and ORDERS_SECRET. Set GOOGLE_ORDERS_WEBHOOK_URL to that deployment's HTTPS /exec URL and GOOGLE_ORDERS_SECRET to the same random secret. Restrict sheet access to authorized staff. The Paid Orders tab uses order ID for duplicate protection. Without a dedicated URL the existing GOOGLE_SHEETS_WEBHOOK_URL receives a compatible contact-shaped message plus the order fields. Its columns, authentication and deduplication depend on the deployed script.
4. Deploy the current code, then run the following against your verified public store origin. The first command checks rejection of an invalid signature, acceptance of an ignored test event, and current Shopify subscriptions. The second registers missing orders/paid and refunds/create callbacks. Never point these at an untrusted host.

```powershell
node scripts/shopify-webhooks.cjs https://YOUR-STORE-DOMAIN
node scripts/shopify-webhooks.cjs https://YOUR-STORE-DOMAIN --register
```

5. In Razorpay configure payment.captured at /api/webhooks/razorpay with its own RAZORPAY_WEBHOOK_SECRET. Keep test and live webhook environments separate. Verify a captured checkout, Shopify creation and recovery with the browser closed. A Shopify refund notification credits the invoice. It does not itself transfer money through Razorpay.
6. For a merchant-managed Shopify location, grant read_merchant_managed_fulfillment_orders and write_merchant_managed_fulfillment_orders to the installed app. Verify read access to fulfillmentOrders. Set SHADOWFAX_PICKUP_ADDRESS with seller name, contact, address_line_1, city, state and pincode as JSON. Supply parcel weights through Shopify variant grams or SHADOWFAX_PACKAGE_WEIGHT_KG. Keep SHADOWFAX_AUTO_BOOK off until staging booking and webhook validation pass. Configure /api/webhooks/shadowfax with the matching Bearer secret for carrier status sync. Test orders are ignored by the live booking flow.

## Isolated provider checks

Only run these commands when intentionally creating sandbox records. They use dedicated test keys. The payment test opens Razorpay Standard Checkout with a mock bank, verifies the signature and captured amount, then requests and checks the refund for the newly created test order. This is separate from the storefront Magic Checkout flow. If the bank flow changes or capture stays pending, review the test dashboard before rerunning. The shipping test books a staging parcel and looks up its assigned AWB. It does not create a Shopify fulfillment.

```powershell
npm run test:sandbox -- payment
npm run test:sandbox -- shipping
```

Use RAZORPAY_TEST_KEY_ID, RAZORPAY_TEST_KEY_SECRET and SHADOWFAX_STAGING_API_TOKEN. The real tracking check also requires an existing shipment. Verify on physical iOS Safari and Android Chrome with a staging deployment before launch. Check address entry, keyboards, UPI return, navigation, duplicate taps, timeout recovery and the tracking map. Browser viewport simulation alone does not exercise banking app handoff.

## Instagram mirrors

New designs use the existing Shopify Admin credentials and private app installation metafields.
Keep INSTAFIX_DESIGN_SIGNING_SECRET stable in each environment. It signs artwork links for one year.
Set NEXT_PUBLIC_SITE_URL to the public HTTPS storefront origin when using a different domain.
Leave MIRROR_STORAGE unset. A hosted INSTAFIX_WORKER_URL and INSTAFIX_WORKER_SECRET are optional
for enhanced post imports and necessary to retrieve legacy worker artwork. Local worker designs
do not migrate automatically. If Instagram withholds a profile photo, customers can upload one.

The default GOOGLE_SHEETS_WEBHOOK_URL writes to Contact Messages. Instagram Tracker reads the
subject and message in columns D and E. Keep the source tab and those columns intact.
Only follow up when DM permission is Yes. Check the Shopify order before fulfilment.
If moving to the dedicated Apps Script receiver, set GOOGLE_MIRRORS_WEBHOOK_URL and
GOOGLE_ORDERS_WEBHOOK_URL to the same updated paid-orders.gs deployment with GOOGLE_ORDERS_SECRET.
New rows will then go to Instagram Mirrors and Paid Orders instead of the Contact Messages tracker.

Run npm run verify and then npm run test:e2e with JM_TEST_PRODUCTION=1 to test without the worker.
Only set JM_TEST_GENERATION=1 for an intentional live storage check. Each Instagram test then
writes one real design and a sheet submission using the store’s public @juztmirrors account.
Generation records the handle and URL without granting DM permission. Payment remains simulated.
