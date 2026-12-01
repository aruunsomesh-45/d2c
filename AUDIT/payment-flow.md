# Payment and lead collection: end-to-end flow

There are two checkout paths and one lead form. This is what each does, in order, and where it is protected.

## Path A: Shopify checkout (the default cart)

1. **Cart.** The visitor adds items. The cart (`CartContext`) keeps variant IDs and quantities in `localStorage`. Prices shown in the cart are for display only.
2. **Start checkout.** "Proceed to checkout" sends `POST /api/checkout` with variant IDs and quantities only.
3. **Server validates** each line: the ID must be a Shopify ProductVariant GID, and the quantity must be an integer from 1 to 50.
4. **Shopify prices the cart.** The server calls Shopify's Storefront API (`cartCreate`). Prices come from Shopify, never from the browser.
5. **Redirect.** The response holds the Shopify `checkoutUrl`. The browser goes there. If Shopify refuses, the visitor sees a clear error. The old guessed-link fallback (which led to a 410 page) has been removed.
6. **Payment on Shopify.** Card, UPI and wallet details are entered on Shopify's checkout. They never reach this server, so card data is out of our PCI scope.
7. **Order event.** When the payment is authorised or paid, Shopify sends `orders/paid` to `/api/webhooks/shopify/orders/paid`.
8. **Webhook checks.** The server verifies the HMAC signature (`SHOPIFY_WEBHOOK_SECRET`, base64 SHA-256 over the raw body). Without a configured secret, every request is refused with 503. A bad signature gets 401.
9. **Invoice.** For paid or authorised orders, the server creates an invoice once per order (repeats return the existing one). Unpaid orders are deferred. Refund events issue a credit note.
10. **Customer access.** The order-confirmation page looks up the invoice. The invoice page needs a signed token that expires after 30 days (`INVOICE_SECURITY_SECRET`, at least 32 characters).

**Known gap (deployment blocker):** invoices are saved to JSON files in `data/invoices/`. Hosted platforms do not keep local files between requests, so invoices would be lost. They must move to durable storage before deployment.

## Path B: Custom Razorpay checkout (`/checkout`)

1. The `/checkout` page loads Razorpay's `magic-checkout.js` script.
2. `POST /api/razorpay/order` sends the cart. The server reads the total from Shopify (`createShopifyCart`), converts it to paise, and calls Razorpay's Orders API with the key secret. The key secret never leaves the server. Only the public key ID is returned.
3. Razorpay's modal collects payment. Its handler returns `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature`.
4. `POST /api/razorpay/verify` recomputes HMAC-SHA256 over `order_id|payment_id` with the key secret and compares in constant time.
5. On success the cart is cleared and the payment ID is shown.

**Gaps:**
- Nothing is persisted after a successful verify. There is no Shopify order and no invoice.
- The browser's success message is not a record of the payment. The authoritative source would be a Razorpay `payment.captured` webhook, which is not implemented.
- Orders paid this way do not appear in Shopify.

**Decision needed:** keep Path B (then add order creation and a Razorpay webhook), or use the Razorpay app inside Shopify checkout and remove Path B.

## Path C: Lead collection form (not a payment)

1. The immersive form validates the same rules the server uses: name, phone with country code (E.164), optional email, both dropdowns, and a per-session idempotency key.
2. `POST /api/enquiry`:
   - honeypot field: filled means "accepted, nothing saved";
   - rate limit: 5 submissions per 10 minutes per IP;
   - server validation of every field;
   - Shopify Admin writes:
     - `customerSet` finds or creates the customer by phone; email is written only when given; no marketing consent is set;
     - `tagsAdd` adds `Just Mirrors Lead` without removing other tags;
     - `metaobjectUpsert` creates the enquiry under handle `enq-<key>`, so a retry updates the same record instead of duplicating it.
3. The visitor sees success only after both Shopify writes are confirmed.

**Gaps:** the Admin token is not configured yet, so nothing has been written to Shopify. The metaobject definition still needs creating (`npm run setup:enquiry-definition`). The rate limit is per server instance.

## Collection security summary

| Control | Where | Status |
|---|---|---|
| Transport encryption | Hosting (TLS) | Depends on host; not verified |
| Server-side validation | enquiry, checkout, contact, razorpay | Implemented and tested |
| Secrets only on the server | Admin token, Razorpay secret, webhook secret | Implemented; the Storefront token is public by design |
| Signed webhooks, fail closed | orders/paid | Implemented and tested |
| Signed, expiring invoice tokens | invoice pages | Implemented and tested |
| Idempotent writes | enquiry, invoices | Implemented; enquiry tested with mocks |
| No PII in logs | contact | Fixed in this audit |
| Rate limiting and honeypot | contact, reviews, enquiry | Implemented; per instance |
| No marketing consent without permission | enquiry | Implemented and tested |

## Tests covering this flow

- Razorpay gateway: 31 tests (signature, amount, Orders API, both routes).
- Shopify checkout route: 4 tests (empty cart, valid cart, failed cart returns no guessed link, malformed items).
- Webhook order flow: 6 tests (paid creates invoice, repeat is idempotent, unpaid is deferred, refund issues credit note, unknown refund is 404, tampered body is 401).
- Webhook signature and route: 7 tests.
- Enquiry validation and endpoint: 15 tests (including Shopify writes and no success on failure).
- Invoice token security: 11 tests.

Total suite: 96 tests, all passing.

**Not tested:** live Shopify writes (no Admin token), live Razorpay payments (no sandbox credentials), and the browser flow.
