# Smoke test report

Script: `scripts/smoke-test.mjs`. Run: `node scripts/smoke-test.mjs http://localhost:3000`.

**Result: 21 PASS, 0 FAIL, 21 total** (against the local dev server).

| Test ID | Description | Status |
|---|---|---|
| SM-01 | Homepage returns 200, no fatal error | PASS |
| SM-02 | Collection pages return 200 | PASS |
| SM-03 | `/contact`, `/checkout`, four policy pages return 200 | PASS |
| SM-04 | Five product pages load and show Shopify images | PASS |
| SM-05 | Missing product returns 404 | PASS |
| SM-06 | Enquiry API rejects an empty body (400) | PASS |
| SM-07 | Contact API rejects missing email (400) | PASS |
| SM-08 | Revalidate API rejects missing secret (401) | PASS |
| SM-09 | Webhook rejects an unsigned request (401 or 503) | PASS |
| SM-10 | Checkout API rejects an empty cart (400) | PASS |

Not covered by the smoke script: browser console errors, broken internal links on every page, and images on collection pages. These need a browser run (NOT RUN).
