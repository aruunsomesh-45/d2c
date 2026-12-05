# Test Report: Just Mirrors

Date: 2026-12-05. Environments: local production build (`next build` + `next start`, port 3100) for browser and API tests; live site (https://www.juztmirrors.in) for read-only checks.

**No real payment was made.** Razorpay is on live keys, and no test mode is configured. Checkout was tested up to the Razorpay window. Orders created by the API tests are unpaid.

## 1. Automated test results

| Suite | Command / script | Result | Notes |
|---|---|---|---|
| Unit and integration | `npx vitest run` | **480 passed (480)** | Lead-tag tests (`tests/contact/contact-lead.test.ts`, `tests/enquiry/route.test.ts`) updated to the current tag `JUZT MIRRORS Lead`. Resolved |
| Typecheck | `npx tsc --noEmit` | PASS | Only stale `.next/` generated files reported when the build folder was not cleaned. Clean build: 0 errors |
| Lint | `npx eslint src` | PASS (0 errors, 8 warnings) | Warnings are image and font rules, left as they are |
| Production build | `npx next build` | PASS | Compiled and generated all routes |
| API phases (payment, discount, pre-order, forms) | `e2e/api-phases.mjs` against the production build | **PASS 30/30** | Creates unpaid Razorpay orders and test enquiries/contacts in Shopify. Records were deleted afterwards |
| Browser: pre-order and forms | `e2e/ui-phases.mjs` against the production build | **PASS 11/11** | Creates one test customer per run (custom quote). Records were deleted afterwards |
| Browser: customer journey (desktop) | `journey.mjs desktop` against the production build | **PASS 10/10** | Add to cart, checkout, promo (invalid, public offer, remove), Razorpay window |
| Browser: customer journey (mobile) | `journey.mjs mobile` | PASS (previous run, before this audit's changes) | Re-run recommended before deploy |
| Browser: newsletter and enquiry modal | `e2e/new-forms.mjs` | PASS 5/5 (previous run) | Re-run recommended before deploy |
| Click-through (product freeze) | `click-through.mjs` | PASS on local build and live site after the earlier fix | |
| Accessibility scan | axe-core 4 via Playwright | See section 4 | |
| Lighthouse | Lighthouse 12, mobile simulation | See PERFORMANCE_REPORT.md | |

## 2. Route and link checks

| Check | Result |
|---|---|
| Home `/`, collections, products, contact, about, checkout, policy pages | 200 (live) |
| All 15 sitemap URLs | All return 200. `/products/products-custom-quote-convex-mirror` is a duplicate product (see AUDIT_REPORT) |
| Internal links on home (23) | 22 × 200. The brochure PDF link returned 404 and was removed (FIXED) |
| Invalid product URL `/products/does-not-exist-xyz` | 404 (local build) |
| Invalid collection URL | 404 (local build) |
| `/custom-mirrors`, `/blog` | 404 (no such page). The nav does not link to them |
| 404 page | Renders, returns 404, `noindex` |
| `/robots.txt` | 200, valid |
| `/sitemap.xml` | 200, valid XML, 15 URLs |

## 3. Edge cases

| Edge case | Result | How verified |
|---|---|---|
| Empty cart | PASS | API 1.6 (`items: []` → 400); unit tests |
| Invalid phone number | PASS | Unit tests (E.164 required); API 4.4 (enquiry) |
| Invalid email | PASS | API 4.2 (contact); UI 4.10 (custom quote shows error, no submit) |
| Missing shipping address | PASS | Unit test: missing address refused (order not created) |
| Payment failure | PASS | Unit test: failed payment creates no order |
| Duplicate payment callback | PASS | Unit tests: idempotency key is the Razorpay payment ID; "does not refund twice" |
| Duplicate webhook | PASS (unit) | Same idempotency key. Not triggered live |
| Product out of stock | PARTIAL | Structured data returns `OutOfStock` (code review). Button state not tested in the browser. PENDING |
| Network interruption (client) | PENDING | Not tested. Server side: "treats a network failure as retryable" (unit) |
| API timeout | PARTIAL | Shopify failure treated as retryable (unit). Client timeout behaviour not tested |
| Invalid product URL | PASS | 404 |
| Refresh during checkout | PENDING | Manual test needed |
| Multiple rapid add-to-cart clicks | PENDING | Manual test needed |
| Duplicate discount use | PASS | API 2.4 (one-time code not consumed by check); unit: already-used code refused |
| Discount on pre-order cart | PASS | API 2.7 (422) |
| Invalid discount code | PASS | API 2.2, 2.3 (422) |
| Rate limit on discount check | PASS (unit) | 10 failures then 429; valid codes do not use the allowance |

## 4. Accessibility (axe-core, desktop, local production build)

| Page | Serious | Moderate | Minor | Main issues |
|---|---:|---:|---:|---|
| Home | 4 | 0 | 2 | `label-content-name-mismatch` (product card links, WhatsApp link, newsletter "Claim voucher" button), `image-redundant-alt` |
| Collections | 7 | 0 | 0 | `color-contrast` on faded zero-count filter options (disabled, exempt under WCAG), `label-content-name-mismatch` |
| Product | 2 | 0 | 0 | `label-content-name-mismatch` |
| Contact | 2 | 1 | 2 | `heading-order`, `label-content-name-mismatch`, `image-redundant-alt` |
| About | 2 | 1 | 0 | `heading-order`, `label-content-name-mismatch` |
| Checkout | 2 | 1 | 0 | `heading-order`, `label-content-name-mismatch` |

Before this pass the home page also had `aria-prohibited-attr` (star ratings) and `color-contrast` (footer caption). Both are FIXED.

Still open (PENDING):
- `label-content-name-mismatch`: an `aria-label` that does not include the visible text, so voice-control users cannot say the visible label. Fix by starting each `aria-label` with the visible text.
- `heading-order`: headings jump levels on contact, about and checkout.
- Keyboard and screen-reader testing was not done manually. Focus styles were not reviewed in this pass.
- Reduced motion: not reviewed in this pass.

## 5. Manual tests not performed
- Real payment (no test mode; live Razorpay keys must not be used for test transactions).
- Shopify order creation after a real payment, and Shopify order status sync.
- Webhook receipt from Razorpay or Shopify (needs a live event).
- Cross-browser testing (only Chrome was used).
- Tablet and desktop layouts were checked by automated overflow and screenshot-free measurement only; visual review is pending.

## 6. Failed tests and known issues
1. Lead-tag unit tests: resolved (tests updated to `JUZT MIRRORS Lead`).
2. Accessibility items in section 4: pending.
3. Hero intro layout shift and LCP (PERFORMANCE_REPORT.md): pending.

## 7. Test data cleanup
Every API and browser run that submitted forms created Shopify records (customers and enquiry metaobjects with `e2e-test+…@example.com` addresses). These were deleted after each run. A final search of the store found no `e2e-test` customers or enquiries. Re-run the test suites only after deciding whether test records should be created at all.
