# Final audit summary

## Phase status
- **1. Discovery:** done (project-discovery.md).
- **2. Code audit:** partial. Security and key quality issues found; no automated unused-code scan.
- **3. Unit tests:** 74 tests, 74 PASS. Coverage not measured.
- **4. Integration:** partial. Shopify products, collections, cart and checkout URL verified. Customer and enquiry persistence BLOCKED (no Admin token).
- **5. Payments:** unit-level PASS; live sandbox tests BLOCKED.
- **6. End-to-end:** NOT RUN (no Playwright; no browser).
- **7. Smoke:** 21 PASS, 0 FAIL. Repeatable script: `scripts/smoke-test.mjs`.
- **8. Responsive:** NOT RUN.
- **9. Performance:** build PASS; Lighthouse NOT RUN.
- **10. Security:** P0 and P1 fixes applied (see security-report.md).
- **11. A/B testing:** plan written; NOT RUN.
- **12. SEO and accessibility:** partial, by inspection.
- **13. Fixes:** 8 logged (bug-fix-log.md).
- **14. Final validation:** unit PASS, smoke PASS, production build PASS, lint 0 errors, typecheck PASS.

## Totals
| Status | Count |
|---|---|
| Unit tests run | 74 (74 PASS) |
| Smoke tests | 21 (21 PASS) |
| Integration checks | 10 (2 PASS, 1 partial pass, 1 partial, 3 BLOCKED, 2 NOT RUN, 1 further NOT RUN) |
| Payment checks | 10 (4 PASS at unit level, 2 BLOCKED, 3 NOT RUN, 1 FAIL by design) |
| End-to-end journeys | 4 (1 partial, 2 BLOCKED, 1 NOT RUN) |
| Bugs fixed | 8 |
| Files deleted | 0 |
| Dependencies removed | 0 (2 packages updated, non-breaking) |

## Security
- Fixed: hardcoded signing secret, fail-open webhook, PII in logs, missing rate limits.
- Open: rotate the Storefront token (it's in git history); contact lead storage.

## Payment verification
- Not verified live. No sandbox run. The custom Razorpay flow does not create Shopify orders.

## Shopify synchronization
- Products, prices, inventory and collections verified through the API.
- Customers and enquiry metaobjects: NOT verified in Shopify Admin (no Admin token).

## Performance
- Not measured. Build succeeds.

## Remaining risks
1. Contact form enquiries are not stored anywhere.
2. The custom Razorpay checkout does not create Shopify orders.
3. The enquiry feature is blocked until the Admin token and definition are set.
4. No robots.txt, sitemap or structured data.
5. Three `<h1>` on the homepage.
6. Critical advisories in Vitest (test tooling only).
7. Rate limits are per server instance.

## Inputs needed to finish the blocked phases
- `SHOPIFY_ADMIN_ACCESS_TOKEN`: custom app token with write_customers, write_metaobjects and write_metaobject_definitions.
- `SHOPIFY_WEBHOOK_SECRET`, plus a signed test event.
- Sandbox payment credentials for the chosen provider.
- Browser access (install Playwright, or connect a browser) for the end-to-end, responsive and Lighthouse runs.
