# Deployment checklist

**Status: NOT READY.** Three blockers must be resolved first. See the list below.

## Blockers
1. **Invoice storage.** Invoices are written to `data/invoices/*.json`. Hosted platforms do not keep local files between requests. Move invoices to durable storage (Shopify metaobjects or a database) before deploying.
2. **Contact form.** Enquiries from `/api/contact` are logged, not stored. Connect them to the Shopify enquiry path or to a stored destination.
3. **Razorpay orders.** The custom `/checkout` path does not create Shopify orders. Choose one: add order creation and a Razorpay webhook, or use the Razorpay app inside Shopify checkout and remove the custom path.

## Environment variables (set in the host's dashboard, never in the repo)

| Variable | Required | Purpose |
|---|---|---|
| NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN | Yes | Store domain |
| NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN | Yes | Public Storefront token (rotate it: it is in git history) |
| NEXT_PUBLIC_SHOPIFY_API_VERSION | Yes | API version, for example 2025-01 |
| SHOPIFY_CLIENT_ID | Yes | Server-only Shopify app client ID |
| SHOPIFY_CLIENT_SECRET | Yes | Server-only Shopify app secret for automatic renewal |
| SHOPIFY_WEBHOOK_SECRET | Yes | Verifies `orders/paid` webhooks (requests are refused without it) |
| INVOICE_SECURITY_SECRET | Yes | Signs invoice tokens; at least 32 characters |
| REVALIDATION_SECRET_TOKEN | Yes | Protects `/api/revalidate` |
| RAZORPAY_KEY_ID | If Razorpay path is kept | Public key ID |
| RAZORPAY_KEY_SECRET | If Razorpay path is kept | Server-only secret |
| RAZORPAY_WEBHOOK_SECRET | Yes for checkout | Verifies Razorpay `payment.captured` webhooks (requests are refused without it). Also needs the Admin token with write_orders. |
| DELHIVERY_API_TOKEN | For the /track page | Delhivery API token (server-only) |
| DELHIVERY_BASE_URL | Optional | Defaults to https://track.delhivery.com; use the staging host for tests |
| DELHIVERY_TRACK_PATH | Optional | Defaults to /api/v1/packages/json/ (confirm with a real AWB) |
| CONTACT_NOTIFICATION_EMAIL | If contact is kept | Where contact leads go |
| SHOPIFY_STORE_FOR_PULL | Optional | Used by the local product pull script only |

Copy `.env.example` for local development. Never commit `.env*.local`.

## Before each deploy
1. `npm run verify`: typecheck, the full test suite, then the production build. All must pass.
2. `npm audit --omit=dev`: must show 0 production vulnerabilities.
3. Confirm every required variable above is set on the host.
4. Rotate the Storefront token, since it has been in git history.

## After deploy
1. `npm run smoke -- https://<your-domain>`: must report 0 failures.
2. Check `/dev/products`, `/dev/testimonial-marquee` and `/dev/*` return 404 on the live site.
3. Place one test order through Shopify checkout with a Shopify test gateway, then confirm the `orders/paid` webhook is delivered and returns 200.
4. Submit one enquiry with a test name, confirm the customer and metaobject appear in Shopify Admin, then delete the test records.

## Rollback
Redeploy the previous build from the host's dashboard. Shopify data is not changed by a code rollback.

## Delhivery One

Connect Shopify at https://help.delhivery.com/home/docs/shopify and select a sync date that avoids old orders. Review unfulfilled orders for payment, shipping eligibility and duplicates before booking. Only the Shopify integration books shipments. Verify the fulfillment has a Delhivery tracking number. Check /orders with checkout email and /track with the waybill. Configure DELHIVERY_API_TOKEN server-side for detailed scans. Without it customers can use the official tracking page.
