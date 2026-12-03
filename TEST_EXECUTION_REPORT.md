# Test Execution Report — Just Mirrors

**Date:** 2026-12-03  
**Test Runner:** Vitest `v3.2.7` (`npm test`)

## Summary
- **Total Unit & Mocked Integration Tests Executed:** 344 (across 33 test files)
- **Passed:** 344
- **Failed:** 0
- **Blocked (E2E / Live Sandbox):** Playwright browser E2E (`tests/e2e/`) & live Razorpay/Shopify sandbox runs (requires `@playwright/test` + sandbox credentials).

## Executed Test Suites

| Test ID | Test Case / Suite | Expected Result | Actual Result | Status | Severity |
|---|---|---|---|---|---|
| UT-01 | `tests/razorpay/payment.test.ts` (19 tests) | HMAC-SHA256 & webhook signature checks pass/reject accurately | 19/19 passed | Passed | P0 |
| UT-02 | `tests/razorpay/go-live.test.ts` (15 tests) | Missing keys fail closed (503); verify/webhook handle retryable vs final errors without leaking secrets | 15/15 passed | Passed | P0 |
| UT-03 | `tests/razorpay/routes.test.ts` (11 tests) | `/api/razorpay/order` validates cart & never leaks internal errors | 11/11 passed | Passed | P0 |
| UT-04 | `tests/payments/razorpay-webhook.test.ts` (7 tests) | Wrong signature rejected (401); missing secret returns 503 | 7/7 passed | Passed | P0 |
| UT-05 | `tests/payments/webhook-flow.test.ts` (6 tests) | Unpaid orders skip invoice; tampered body rejected | 6/6 passed | Passed | P0 |
| UT-06 | `tests/checkout/fulfil.test.ts` (9 tests) | Idempotent Shopify order creation & amount mismatch handling | 9/9 passed | Passed | P0 |
| UT-07 | `tests/checkout/payment-edges.test.ts` (16 tests) | Duplicate callbacks, amount tampering, currency & status edge cases | 16/16 passed | Passed | P0 |
| UT-08 | `tests/edge/edge-cases.test.ts` (57 tests) | Cart, pricing, shipping, and boundary edge cases | 57/57 passed | Passed | P1 |
| UT-09 | `tests/security/invoice-security.test.ts` (11 tests) | Scoped invoice token prevents IDOR | 11/11 passed | Passed | P0 |
| UT-10 | `tests/security/webhook-route.test.ts` (3 tests) | Shopify webhook fails closed without secret or valid HMAC | 3/3 passed | Passed | P0 |
| UT-11 | `tests/security/audit-fixes.test.ts` (6 tests) | Security audit regression checks | 6/6 passed | Passed | P1 |
| UT-12 | `tests/delhivery/track.test.ts` & `shipment.test.ts` (29 tests) | AWB validation, tracking & shipment parsing | 29/29 passed | Passed | P2 |
| UT-13 | `tests/tracking/order-tracking.test.ts` & `prefill.test.ts` (32 tests) | Order + email lookup without PII leak | 32/32 passed | Passed | P2 |
| UT-14 | `tests/contact/contact-lead.test.ts` & `enquiry/*` (20 tests) | Form validation, honeypot, Shopify lead persistence | 20/20 passed | Passed | P2 |
| E2E-01 | `tests/e2e/*` (Playwright browser flows) | Full browser checkout with Razorpay Test Mode & Shopify sandbox | Not executed (`@playwright/test` not installed; sandbox creds not configured for automated E2E) | Blocked | P1 |

---

## Audit-report test run (JM_Audit_Report, sections 9, 10, 15 and addendum)

Status key: **Pass** (run and passed), **Fixed in this run** (gap found and fixed, tested locally, not yet deployed), **Partial**, **Not run**, **Not applicable** (feature not built or irrelevant to this project).

| # | Report test | Result | Evidence |
|---|---|---|---|
| 1 | Invalid Shopify HMAC → rejected | Pass | Live: 401 (no HMAC and wrong HMAC); unit webhook route tests |
| 2 | Unpaid Shopify order → no invoice | Pass | Unit: `tests/payments/webhook-flow.test.ts` |
| 3 | Duplicate paid webhook → no duplicate invoice | Partial | Invoice creation checks for an existing invoice (code). Not separately re-tested live. |
| 4 | Razorpay invalid signature → not successful | Pass | Live: 400; unit `payment.test.ts`, `routes.test.ts` |
| 5 | Amount / currency mismatch → no fulfilment | Pass | Unit: `payment-edges.test.ts`, `delivery-charges.test.ts` |
| 6 | Duplicate refund webhook → no duplicate credit note | **Fixed in this run** | Gap found: no duplicate check. Now returns the existing credit note for the same Shopify refund ID. Unit tested. |
| 7 | Partial / multiple refunds → correct totals | **Fixed in this run** | Cumulative credit cap added (cannot exceed invoice total). Unit tested. |
| 8 | Unauthorised invoice access → denied | Pass | Live: 403 (no token, wrong token) |
| 9 | Malformed API input → validation error | Pass | Live: 400 (malformed JSON, empty enquiry, invalid email) |
| 10 | Regression suite | Pass | 371 of 371 unit tests |
| S1 | Sessions / authentication | Not applicable | Guest checkout; no customer login to attack |
| S2 | CSRF / CORS | Not applicable (no cookie login) | Browser CORS not tested live |
| S3 | XSS / output encoding | Partial | Invoice HTML escaped (tested). Contact name not re-tested live. |
| S4 | Injection (order number, filters) | Pass | Order number is digits-only (unit tested) |
| S5 | SSRF / URL fetching | Not applicable | Only fixed geocoding service; no user-supplied URLs |
| S6 | Uploads | Not applicable | No upload feature |
| S7 | Rate limiting | Partial | Unit tested; live test not run (would block the tester) |
| S8 | Secrets exposure | **Fail (action needed)** | Credentials pasted in chat. Rotate them. |
| S9 | Privacy / retention | Not run | Needs a data-retention policy decision |
| S10 | Backup / recovery | Not run | No backup configured |
| S11 | Logging / incident response | Partial | Errors logged; no alerting configured |
| S12 | Dependency scanning | Not run | `npm audit` not executed in this run |
| E1 | Cart → payment: server-side totals | Pass | Unit + live order creation |
| E2 | Payment success → paid order (server verified) | Pass | Live orders #1002 and #1003 |
| E3 | Payment/webhook ordering | Partial | Same code path (unit); no live replay |
| E4 | Inventory concurrency | Not applicable | No reservation system built |
| E5 | Discounts | Not applicable | No discount codes applied at checkout (copy removed) |
| E6 | Order cancellation | Not applicable | Not built |
| E7 | Refund lifecycle end to end | Partial | Credit-note logic fixed and tested. Shopify refund webhook not registered. |
| E8 | Invoice timing | Pass | Created only from paid state (unit) |
| E9 | Delivery integration | Not applicable | Shipment creation not connected to orders |
| E10 | Customer notifications | Partial | Shopify confirmation sent when an email exists (fixed; not yet deployed) |
| O1 | Staging parity | Not applicable | No staging environment exists |
| O2 | Deployment verification | Partial | Live smoke: 21 of 21 and live checklist pass (last run) |
| D1 | Design / SEO / accessibility / performance | Not run | Separate review, out of scope for this test run |

**Real payments, live webhook delivery and browser journeys were not tested.** They need Razorpay test-mode keys, the Shopify webhook secret, and browser access.

**Items I'd drop from the report as irrelevant to this project:**
- Section 6 skill references, `find-skills`, the local `security-audit` skill file, and the "free-plan access" note. These describe the reviewer's tooling, not your website.
- Shiprocket: the project uses Delhivery.
- The "Conversation Review 12–22" register: it is a record of the review process, not a test.

**Items that need a human decision:**
- GST: the credit-note tax uses a flat 18% rate. A tax professional should review it.
- Data retention and backup policy (S9, S10).

Next step: deploy these fixes, then register the Shopify webhook and set its secret, so the refund and invoice paths can be tested live.
