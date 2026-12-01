# Payment audit

**Providers found in code:** Shopify checkout (cart to `checkoutUrl`) and a custom Razorpay flow (`/checkout`, `/api/razorpay/order`, `/api/razorpay/verify`). Which provider actually takes payment depends on the Shopify payment settings, which I have not inspected through the API.

**Status: BLOCKED for live verification.** No sandbox credentials were provided, and no test transactions were made.

| Test ID | Scenario | Status | Evidence |
|---|---|---|---|
| PY-01 | Razorpay signature verification (valid, forged payment ID, wrong secret) | PASS (unit) | tests/razorpay/payment.test.ts |
| PY-02 | Amount comes from the server (Shopify cart total), not the browser | PASS (unit) | tests/razorpay/routes.test.ts |
| PY-03 | Razorpay orders use INR only; non-INR is refused | PASS (unit) | tests/razorpay/routes.test.ts |
| PY-04 | Webhook refuses unsigned or wrongly signed events | PASS (unit) | tests/security/webhook-route.test.ts |
| PY-05 | Successful payment (sandbox) | BLOCKED | No sandbox credentials |
| PY-06 | Failed, cancelled or pending payment | BLOCKED | No sandbox credentials |
| PY-07 | Duplicate webhook events are idempotent | NOT RUN | Webhook handler not reviewed for idempotency |
| PY-08 | Refund and partial refund sync | NOT RUN | Needs a sandbox refund |
| PY-09 | Order-payment and currency mismatch | NOT RUN | Needs a real Shopify order |
| PY-10 | Shopify order created for Razorpay payments | FAIL (by design of the current code) | The custom Razorpay flow does not create a Shopify order, so those payments will not appear in Shopify, invoices or order history |

**Fixed in this audit:** the webhook accepted unsigned requests when its secret was unset (CQ-3). It now refuses them.

**Open risk (P1):** PY-10. Use the Razorpay app inside Shopify checkout, or add Shopify order creation to `/api/razorpay/verify`.
