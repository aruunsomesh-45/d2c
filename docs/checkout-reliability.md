# Checkout operations and recovery

## What protects each payment

1. The checkout server prices variants and validates artwork, quantities and discounts. It stores the priced lines, custom attributes, deposit basis and discount code as a private Shopify app metafield before returning a Razorpay order to the browser. The browser keeps a checkout attempt ID in session storage. The payment itself stays with Razorpay.
2. The signed browser callback and signed Razorpay webhook share the same server workflow. Read the payment and verify its order, capture, currency, amount, refund status and shipping data. Return any completed order before evaluating mutable checkout data.
3. Search for existing orders using the exact payment reference. Multiple matches require review. A single atomic Shopify metafields write claims the payment and checkout intent with create-only compare digests. Only the successful writer may submit the order. Repeated attempts cannot take over an uncertain write.
4. Record the existing Razorpay sale, delivery contact, receipt email when supplied, physical shipping flag, prices and custom properties in Shopify. Store the returned order ID against the payment. Further delivery callbacks must agree with this mapping before generating invoices, writing Sheets or booking a courier.
5. A retry after a lost response searches for the payment again. Search may lag. No result does not establish that the order failed. Never reset the claim on a timer. An uncertain write keeps its coupon reservation.

## Daily review

Vercel runs the authenticated checkout audit daily at 02:30 UTC, around 08:00 IST. Check the function logs for `Checkout audit exception`, `Daily checkout audit incomplete`, `Checkout review required`, `Order held for payment reconciliation` and `Checkout intent collision`. The audit reads the previous 48 hours of Razorpay payments, ending 15 minutes before the run. It reports failures through logs and a non-success HTTP response. No messages are sent externally. The audit does not issue refunds or create orders.

Compare older open cases separately until resolved. Compare settlement reports with Shopify transactions, including subsequent refunds outside the rolling window. If the audit times out, review the missing interval and scale to paged background jobs before traffic grows further.

## Handling an exception

| Condition | Safe response |
| --- | --- |
| Submitted with no confirmed result | Check Shopify by payment reference, gateway order, time and transaction. Check for a completed write before any manual action. Preserve the claim. |
| Two Shopify orders and one capture | Hold both from dispatch until a canonical order is identified. Review inventory movement, receipts, invoice and credit notes, sheet rows and courier bookings. Never refund a second time to resolve a bookkeeping duplicate. |
| Two captures for one intended purchase | Compare the customer's intent, gateway IDs and settlements. Require an authorised decision before refunding or shipping. |
| Shopify refund differs from Razorpay | Check the actual gateway refund ID, state and amount. A Shopify financial label alone does not establish that money moved. |
| Missing address, legacy cart or unavailable variant | Verify item and delivery details privately. Do not manufacture placeholder contacts, ship a substitute or ask for a second payment. |
| Refunding or uncertain refund | Review Razorpay first. Keep automated order creation blocked until settled. |
| Partial payment | Check the preorder deposit and the separate balance payment. Only paid orders may trigger final delivery. |

## Release safeguards

Run TypeScript and the checkout, webhook, invoice, shipping and full regression suites. Test real money movement only with isolated test credentials and a test store. Check the public checkout loads and unsigned callbacks fail. Monitor the first new purchase through Razorpay, Shopify, the invoice, Sheets and courier status. Review new customer association and shipping flags. If checkout must be paused, keep signed webhook intake and the payment claims available. Do not roll back to an unguarded order writer, delete ledger data or uninstall the Shopify app as a recovery step.

The guard covers this app's order writers. An independent integration, manually created order or separate checkout in another session can still produce another sale. Protect Shopify app access and keep credential rotation and independent reconciliation in the operating procedure.
