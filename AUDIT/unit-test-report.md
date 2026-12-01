# Unit test report

Command: `npx vitest run`. Result: **8 files, 74 tests, 74 PASS, 0 FAIL.**

| Test ID | Area | File | Tests | Status |
|---|---|---|---|---|
| UT-01 | Name, phone, email, dropdown values, honeypot, idempotency key | tests/enquiry/validate.test.ts | 9 | PASS |
| UT-02 | Enquiry endpoint: saves customer and enquiry, no success on failure, rate limit, honeypot, no Shopify config | tests/enquiry/route.test.ts | 6 | PASS |
| UT-03 | Product type from Shopify, price bracket, custom min/max, checkboxes, combined filters | tests/filters/filters.test.ts | 14 | PASS |
| UT-04 | Invoice tokens: round trip, scope, tampering, expiry, old literal secret, fail-closed, 32-character minimum | tests/security/invoice-security.test.ts | 11 | PASS |
| UT-05 | Webhook HMAC: valid, invalid, missing header, fail-closed | tests/security/invoice-security.test.ts | 4 | PASS |
| UT-06 | Webhook route: 503 without secret, 401 unsigned, 401 wrong signature | tests/security/webhook-route.test.ts | 3 | PASS |
| UT-07 | Razorpay: paise conversion, HMAC, Orders API request and errors, order and verify routes | tests/razorpay/*.test.ts | 31 | PASS |

Coverage: **NOT RUN.** `@vitest/coverage-v8` is not installed.

Product functionality (price calculation, variant selection, inventory display, availability, discounts, currency formatting): **NOT RUN** as unit tests. Partly covered through the filter tests and smoke tests.

Cart functionality (add, remove, quantity, totals, persistence): **NOT RUN.** No cart unit tests exist in the repo.
