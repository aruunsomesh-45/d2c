# Deployment Checklist: Just Mirrors

Date: 2026-12-05. Status uses the audit brief's labels: PASS, FAIL, FIXED, PENDING, BLOCKED, NOT APPLICABLE.

**Recommendation: not ready for a full production sign-off.** The changes in this pass are ready to deploy once the items in section 2 are decided. Nothing has been deployed in this pass.

## 1. Gate

| Gate | Status | Evidence |
|---|---|---|
| No unresolved critical security issues | FAIL (conditional) | Production dependencies: 0 vulnerabilities. Dev-only `vitest` chain has 2 critical advisories (not shipped to users). `PREORDER_ADMIN_SECRET` not set in production (see 2.1) |
| No broken primary routes | PASS | Home, collections, product pages (regular and pre-order), contact, about, checkout, policies all return 200 |
| Production build succeeds | PASS | `next build` completes; all routes generated |
| TypeScript checks pass | PASS | `tsc --noEmit`: 0 errors after clean build |
| Lint checks pass | PASS | 0 errors; 8 warnings |
| No critical console errors | PASS | No page errors on the pages checked |
| Sitemap accessible | PASS | 200, 15 URLs |
| Robots.txt accessible | PASS | 200 |
| Canonical URLs verified | PASS (local build) / PENDING (live) | Verified on the local production build. Live site will show them after deploy |
| Product SEO verified | PASS (local build) | Product title, description, price, currency, availability, image, breadcrumb |
| Structured data validated | PARTIAL | JSON parsed without errors. Google Rich Results Test not run (external service) |
| Mobile experience verified | PARTIAL | No horizontal overflow at 390 px; journey run on mobile in the previous pass. Visual review pending |
| Payment integration tested | BLOCKED (partial) | Order creation, discount pricing and the Razorpay window are tested. Completing a payment needs a test mode, which is not configured |
| Shopify order creation verified | BLOCKED | Requires a completed payment |
| Environment variables verified | FAIL | Names checked: `PREORDER_ADMIN_SECRET` missing in production. Values not read |
| Analytics verified | NOT APPLICABLE / not configured | No analytics installed |
| Rollback plan prepared | PASS | See section 4 |

## 2. Decisions and actions required before deploy

1. **Lead-tag tests:** resolved. Tests now expect the current tag `JUZT MIRRORS Lead`. All 480 tests pass.
2. **Set `PREORDER_ADMIN_SECRET` in Vercel production.** Generate a random value of at least 24 characters, store it in a password manager, and add it in the Vercel dashboard. Until then the pre-order balance and cancellation endpoints refuse every request.
3. **Approve the deployable changes** (listed in AUDIT_REPORT.md): canonical URLs, JSON-LD, the home-page video loading fix, removal of broken brochure links, unused code removal, `X-Powered-By` header removal, and the accessibility fixes.
4. **Confirm the Shopify duplicate product.** `products-custom-quote-convex-mirror` duplicates `custom-quote-convex-mirror`. Hide or delete it in Shopify. This is a store change and needs your confirmation.
5. **Hero intro changes (performance).** Decide whether the intro can change so the heading appears sooner. Needs your visual approval.

## 3. Pre-deploy checks to re-run on the final build
- `npx vitest run` (expect 480/480).
- `npx tsc --noEmit` and `npx next build` (after removing `.next`).
- `e2e/api-phases.mjs`, `journey.mjs desktop` and `journey.mjs mobile` against the production build. Re-run `ui-phases.mjs` and `new-forms.mjs` only if you accept test records being created in Shopify. Delete the records afterwards.
- Live after deploy: canonical tags on home, shop, contact and a product page; JSON-LD on a product page; `/brochure/...` no longer linked; `X-Powered-By` header absent.

## 4. Rollback plan
- The previous production deployment is kept by Vercel (it was the build from commit `cbc3317`). Roll back from the Vercel dashboard (Deployments → previous ready deployment → Promote to Production), or with `vercel rollback` from the project directory.
- Source rollback: `git revert` the commit that contains this pass. Nothing in this pass has been committed yet, so reverting is also possible by discarding the working-tree changes (after you confirm).
- Shopify changes: none were made in this pass, except deleting test records created by the test runs.
- Razorpay: no payments or refunds were made during testing.

## 5. Deployment approval
- [ ] Items 2.1 to 2.5 decided or accepted
- [ ] Final build and tests re-run (section 3)
- [ ] Owner approval to commit and push
- [ ] Owner approval to promote to production
- [ ] Live post-deploy checks (section 3) completed
