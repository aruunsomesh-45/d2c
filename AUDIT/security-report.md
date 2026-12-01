# Security report

| # | Area | Finding | Severity | Status |
|---|---|---|---|---|
| S-1 | Secrets in code | Hardcoded invoice and webhook signing secret | P0 | FIXED: removed; fails closed |
| S-2 | Webhook | Fail-open when the secret is unset | P0 | FIXED: refuses with 503 |
| S-3 | Storefront token | Token once committed as a fallback literal | P2 | Removed from code; still in git history. Recommend rotating it in Shopify. |
| S-4 | Admin token | Server-only, read from the environment; not in client code or responses | - | PASS (code review) |
| S-5 | PII in logs | Contact form logged email and phone | P1 | FIXED |
| S-6 | Rate limiting | Contact and reviews had none | P2 | FIXED. Limits are per server instance, so they are a first line of defence. |
| S-7 | Honeypot | Added to contact and enquiry | - | FIXED |
| S-8 | Invoice access | Token scope, expiry and tampering | - | PASS (UT-04) |
| S-9 | Invoice demo bypass | `?demo=true` skips the token only when NODE_ENV is not production | P3 | Accepted |
| S-10 | Revalidate endpoint | Requires a secret | - | PASS (SM-08) |
| S-11 | Input validation | Enquiry: full server-side validation. Contact: email check only. | P2 | Contact needs the same validation |
| S-12 | Error messages | Razorpay and Shopify errors are returned as generic text | - | PASS (code review) |
| S-13 | Production dependencies | `npm audit --omit=dev`: 0 vulnerabilities | - | PASS |
| S-14 | Development dependencies | Vitest and its helpers: 2 critical and 1 moderate after non-breaking fixes | P3 | Test tooling only. The fix needs Vitest 5, a major upgrade, not applied. |
| S-15 | Environment files | `.env*.local` ignored by git; `.env.example` has placeholders only | - | PASS |
| S-16 | HTTPS, CORS, CSRF, cookies, sessions | No session or cookie login in the app. Deployment TLS not checked (no host configured). | - | NOT RUN |
| S-17 | XSS | `dangerouslySetInnerHTML` renders product descriptions from Shopify | P2 | Descriptions are store-owned content; review before user-generated content is added |
| S-18 | Customer data exposure | Enquiry data goes only to Shopify Admin; no public read endpoint | - | PASS (code review) |

**Required production configuration:** `SHOPIFY_WEBHOOK_SECRET`, `INVOICE_SECURITY_SECRET` (at least 32 characters), `SHOPIFY_ADMIN_ACCESS_TOKEN`, `REVALIDATION_SECRET_TOKEN`. Without them, the related features refuse to run, by design.
