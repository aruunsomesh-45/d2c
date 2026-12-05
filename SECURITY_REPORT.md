# Security Report: Just Mirrors

Date: 2026-12-05. Method: repository inspection, `npm audit`, live HTTP checks against https://www.juztmirrors.in, the Vercel project's environment-variable **names** (values were not read or printed), and unit tests.
No secret values appear in this report.

## 1. Summary

| Area | Status | Notes |
|---|---|---|
| Secrets in git | PASS | Only `.env.example` is tracked. `.gitignore` covers `.env` and `.env*.local` |
| Secrets in client bundle | PASS | Only `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`, store domain, API version and site URL are public. The Storefront token is designed to be public |
| Razorpay webhook signature | PASS | Live: POST without a signature returns 401 |
| Shopify webhook HMAC | PASS (code) | `verifyShopifyWebhookHmac` on `x-shopify-hmac-sha256`. Not exercised live (needs a real Shopify webhook) |
| Payment verification | PASS (tests) | Forged signature rejected (400); server-side price used for orders (tested) |
| Admin pre-order endpoints | PASS (tests) | 401 without or with a wrong bearer secret. Fails closed if the secret is missing or shorter than 24 characters |
| Pre-order admin secret in production | **BLOCKED: not set** | `PREORDER_ADMIN_SECRET` is not in the Vercel production environment. See section 4 |
| Input validation | PASS (tests) | Contact, enquiry, discount code, cart lines, phone (E.164) and email validated server-side |
| Rate limiting | PASS with a risk | Fixed-window limits exist (`src/lib/enquiry/rateLimit.ts`). The store is in memory, so limits are per server instance. See section 5 |
| Honeypot on forms | PASS (tests) | Bot submissions get a success response and save nothing |
| Dependency vulnerabilities (production) | PASS | `npm audit --omit=dev`: 0 |
| Dependency vulnerabilities (all) | PENDING | 3 remaining, all in `vitest` (dev only): 2 critical, 1 moderate. Fix needs a semver-major upgrade of vitest. Not applied |
| HTTPS / HSTS | PASS | `max-age=63072000` |
| `X-Content-Type-Options` | PASS | `nosniff` |
| `X-Frame-Options` | PASS | `SAMEORIGIN` |
| `Referrer-Policy` | PASS | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | PASS | camera, microphone, geolocation disabled |
| `X-Powered-By` | FIXED (local) | Header removed with `poweredByHeader: false`. Takes effect after redeploy |
| Content-Security-Policy | PENDING | Not set. A strict policy would need to allow Razorpay, Shopify and Google Fonts. Needs testing |
| `dangerouslySetInnerHTML` | PASS | Used for JSON-LD (escaped `<`) and one style block. The one other use is in the dev-only products page, which returns 404 in production |
| `eval` / `new Function` | PASS | Not found |
| Error responses | PASS (spot checks) | Generic messages (for example "Payments are not available right now"). No stack traces returned |
| Dev routes in production | PASS | `/dev/products` returns 404 in production |
| Analytics / tracking scripts | NOT CONFIGURED | No analytics installed. Nothing to audit, and nothing to lose |

## 2. Findings

### 2.1 Pre-order admin secret not set in production (BLOCKED)
- The pre-order balance-link and cancellation endpoints need `PREORDER_ADMIN_SECRET` (at least 24 characters). The variable is missing from the Vercel production environment.
- Effect: the endpoints refuse all requests (fail closed). Balance collection and pre-order cancellations cannot be run from production until the secret is set.
- Action for you: generate a long random value and add it as `PREORDER_ADMIN_SECRET` in Vercel production. Store it in your password manager. I have not created or printed any secret.

### 2.2 Vercel `SHOPIFY_ADMIN_ACCESS_TOKEN` (not re-verified)
- The variable exists in production. Its validity was not checked in this pass. Earlier contact-form writes failed with a suspected stale token. Re-test a contact submission on the live site after the next deploy.

### 2.3 Rate limits are per instance (PENDING, risk)
- `src/lib/enquiry/rateLimit.ts` stores counters in memory. On serverless hosting, each instance keeps its own counter, so a determined client can spread requests across instances.
- Mitigation options: a shared store (for example Upstash Redis or a Shopify metaobject) or Vercel's firewall rate rules.

### 2.4 Missing Content-Security-Policy (PENDING)
- A CSP would reduce the impact of any future XSS. It must allow Razorpay checkout, Shopify CDN images and videos, Google Fonts, and the inline JSON-LD and Next.js scripts. Introduce it in report-only mode first.

### 2.5 Dev dependencies with known vulnerabilities (PENDING)
- `vitest` 5.1.2 (dev only) pulls in `tinypool` (critical), `@vitest/mocker` (moderate) and `vitest` itself (critical). These are test-runner packages and do not ship to users.
- Fixing them needs `vitest@latest` (a major version change). Test suite compatibility must be checked first.
- Fixed in this pass without a major change: `cross-spawn` (critical) and `minimatch` (low).

### 2.6 Logging of server errors (PENDING review)
- `src/lib/shopify/client.ts` logs the full error object when a Shopify call fails. Errors from `fetch` should not contain the access token, but this was not reviewed line by line. Recommend reviewing before a public launch.

## 3. Changes made in this pass
- `next.config.ts`: `poweredByHeader: false`.
- `package.json` / `package-lock.json`: non-breaking `npm audit fix` (dev dependencies only).
- Removed unused code and the stray dev-only files listed in AUDIT_REPORT.md.

## 4. Environment variable names (production, from `vercel env ls production`)

Present: `SHOPIFY_WEBHOOK_SECRET`, `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`, `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`, `NEXT_PUBLIC_SHOPIFY_API_VERSION`, `CONTACT_NOTIFICATION_EMAIL`, `REVALIDATION_SECRET_TOKEN`, `VERCEL_OIDC_TOKEN`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SHOPIFY_ADMIN_ACCESS_TOKEN`.

Missing: `PREORDER_ADMIN_SECRET`.

Values were not read. The CLI shows them as hidden or encrypted.

## 5. Remaining risks (ranked)
1. Pre-order admin workflow cannot run in production until `PREORDER_ADMIN_SECRET` is set (2.1).
2. Rate limits are per instance (2.3).
3. No CSP (2.4).
4. Dev-only vulnerable test tooling (2.5). Low impact on users.
5. Unverified Shopify admin token in production (2.2).
