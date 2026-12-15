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

## Shadowfax

1. Set the server-side variables in `.env.example`. Start with a Shadowfax staging token and URL, and a real seller pickup/return address in `SHADOWFAX_PICKUP_ADDRESS`. The address JSON uses `name`, `contact`, `address_line_1`, `city`, and `pincode`, with optional `address_line_2` and `state`. Configure `SHADOWFAX_PACKAGE_WEIGHT_KG` if Shopify's item weights are missing or the packed weight is greater.
2. Keep the Shopify `orders/paid` subscription pointed at `/api/webhooks/shopify/orders/paid`. The Admin app needs `read_orders`, `write_orders`, `read_merchant_managed_fulfillment_orders`, `write_merchant_managed_fulfillment_orders`, and `write_fulfillments`, plus access to the order's protected shipping data and permission to fulfill and ship orders.
3. Register the forward callback in Shadowfax 360 at `https://<your-domain>/api/webhooks/shadowfax` using the default callback payload and the custom `Authorization: Bearer <SHADOWFAX_WEBHOOK_SECRET>` header.
4. Set `SHADOWFAX_AUTO_BOOK=true` on staging, place a paid Razorpay test order, and check that Shopify's `shadowfax.booking` order metafield contains the AWB. Open `/track` using the order number and checkout email, then verify that the first dispatch milestone creates a Shopify fulfillment and later callbacks add delivery events.

Automatic booking covers paid INR Razorpay orders shipped as one parcel from a single Shopify fulfillment location. Orders requiring an e-way bill, custom fulfillment arrangements, and orders already fulfilled elsewhere need manual handling. If `shadowfax.booking` remains `pending`, look up the client order ID `JM-<Shopify numeric order ID>` in Shadowfax 360. If it exists, record the assigned AWB or replay the carrier callback. Clear the pending claim and replay the Shopify webhook only after confirming the carrier never accepted the booking. This avoids duplicate pickups when a carrier response times out.
