# Just Mirrors: Codebase, UI and Technical Audit

Date: 2026-12-05. Scope: the Next.js storefront in this repository, tested against the live site (https://www.juztmirrors.in) and a local production build.
Nothing in this audit has been deployed. The changes listed below are in the working tree, not on `master`.

## Summary

| Category | Issues found | Fixed (tested) | Pending | Blocked |
|---|---:|---:|---:|---:|
| Codebase | 19 | 16 | 3 (two routes/API kept by decision, lint warnings) | 0 |
| UI/UX | 8 | 3 | 4 (hero h1, hero layout shift, heading order, label names) | 0 |
| Technical SEO | 8 | 4 | 3 (multiple h1, checkout noindex, custom mirror page) | 1 (duplicate Shopify product) |
| Performance | 5 | 1 | 4 (hero LCP, hero CLS, image sizing, reel file size) | 0 |
| E-commerce | 4 | 0 | 0 | 4 (no test mode, no real payment, no live webhook) |
| Security | 7 | 2 | 4 (rate limit scope, no CSP, dev-only vulns, error-log review) | 1 (`PREORDER_ADMIN_SECRET` not set in production) |
| Accessibility | 7 | 2 | 4 (label names, heading order, redundant alt, manual keyboard/SR review) | 0. One item exempt: disabled filter contrast |
| Testing | 4 | 2 | 1 (lead-tag tests) | 1 (real-payment and webhook tests) |

Counts describe the items listed in each section of this report. Items marked "kept" are deliberate decisions, not oversights.

"Fixed" means the change was made and re-tested. "Pending" means a known issue still open. "Blocked" means it needs something outside this repository, such as a Razorpay test mode, a Shopify store change, or your approval to deploy.

## Codebase

| File or item | Problem | Reason / action | Dependencies checked | Verification |
|---|---|---|---|---|
| `src/components/cta/ClosingBand.tsx` | Unused component | Removed (`git rm`) | Imports searched by exact path: 0 | tsc, vitest, build pass |
| `src/components/pdp/ApertureSliderSection.tsx` | Unused component | Removed | 0 importers | as above |
| `src/components/pdp/EditorialFullWidthBanner.tsx` | Unused component | Removed | 0 importers | as above |
| `src/components/testimonials/HomeTestimonialShowcase.tsx` | Unused component | Removed | 0 importers | as above |
| `src/components/testimonials/ProductTestimonialCards.tsx` | Unused component | Removed | 0 importers | as above |
| `src/components/testimonials/ProductTestimonialSection.tsx` | Unused component | Removed | 0 importers | as above |
| `src/components/tracking/TrackingForm.tsx` | Orphan since the `/track` page was removed | Removed | Only referenced the tracking map | as above |
| `src/components/tracking/TrackingMap.tsx` | Used only by the removed tracking form and dev preview | Removed | Only the leaflet package used it | as above |
| `src/components/ui/demo.tsx` | Demo file, used only by the dev marquee preview | Removed | Self-referencing re-export after removal | as above |
| `src/app/dev/track-preview/page.tsx` | Dev preview of the removed map | Removed | Dev only | as above |
| `src/app/dev/testimonial-marquee/page.tsx` | Dev preview | Removed | Dev only | as above |
| `src/lib/mockData.ts` | Unreferenced mock data | Removed | 0 importers | as above |
| `components/` (repository root) | Stale duplicate of `src/components/ui`, with a self-referencing `demo.tsx` that broke typecheck once `src` was cleaned | Removed | No imports from `src`, `tests` or `scripts` | tsc clean |
| `public/videos/reel-3-h264.mp4` | 0-byte stray file, no references | Removed | grep: no references | build pass |
| `leaflet`, `@types/leaflet` (npm) | Used only by the removed tracking map | Uninstalled | grep: only `TrackingMap.tsx` | build pass |
| `package.json` / `package-lock.json` | `npm audit fix` (non-breaking) for `cross-spawn` and `minimatch` (dev dependencies) | Modified | Non-breaking fix only | vitest same result (478/480) |
| `src/app/dev/products/page.tsx` | Dev page that reads local product data | **Kept**. Returns 404 in production (`NODE_ENV` guard) | Dev only | Live check: 404 |
| `src/app/api/track/*`, `src/lib/delhivery/*` | Tracking API routes with no page calling them | **Kept**. Delhivery integration may still be needed (e.g. for emails). Decision for you | tests in `tests/tracking`, `tests/delhivery` | tests pass |
| `src/components/home/FrameSlider.tsx`, `ReelSlider.tsx` | Performance issue (see Performance) | Modified | see PERFORMANCE_REPORT.md | build + Lighthouse |

Other codebase checks:
- `console.log` in `src` (excluding dev): 1 occurrence. Not removed. Recheck if needed.
- ESLint: 0 errors, 8 warnings (`@next/next/no-img-element` x4, `no-page-custom-font` x1, 3 others). Warnings left as they are.
- Commented-out code and duplicate CSS were not systematically removed in this pass. Pending.
- Unused npm dependencies: `gsap` (4 files), `lenis` (1), `lucide-react` (39), `clsx` (1), `tailwind-merge` (1). All used. `@types/leaflet` was removed with `leaflet`.
- Unused images: not checked in this pass. Pending.

## UI/UX (live and local production build; mobile 390 px, tablet 820 px, desktop 1300 px)

Pages checked: home, collections/all, a collection, two product pages (regular and pre-order), contact, about, checkout, a policy page, and the 404 page.

| Check | Result |
|---|---|
| Horizontal scrolling (all pages, 3 widths) | PASS: 0 px overflow |
| Broken images | PASS: 0 |
| JavaScript errors on page load | PASS: none (the 404 page logs its expected 404 response) |
| 404 page renders and returns 404 | PASS |
| Lead popup on first visit | PASS: appears after 8 s (desktop and mobile) |
| Footer social hover caption contrast | FIXED: text colour lightened |
| Broken "Download Studio Brochure" links (footer and contact section) | FIXED: links removed. The PDF does not exist in the repository, so there was nothing to link to |
| Hero shows three separate `<h1>` headings | PENDING: needs a visual check, see SEO_CHECKLIST |
| Hero intro animation causes layout shift (CLS 0.32–0.35 on home) | PENDING: see PERFORMANCE_REPORT |
| Filter options with zero products are faded (low contrast) | Accepted: disabled controls are exempt from WCAG contrast |
| Visual identity, GSAP and Lenis experience | Preserved. The only visual change is the side thumbnails in the frame slider, which are now still poster images (they were 60% dark overlays, so the difference is small) |

Remaining UI issues (pending):
- Heading order on contact, about and checkout (an `h3` appears before an `h2`).
- Some links and buttons have an `aria-label` that differs from the visible text (product card links, newsletter "Claim voucher"). See TEST_REPORT.md, accessibility section.

## Files modified in this audit (working tree, not committed)

- `src/app/layout.tsx`: Organization and WebSite JSON-LD.
- `src/app/page.tsx`: canonical URL for the home page.
- `src/app/about/page.tsx`: canonical URL.
- `src/app/contact/page.tsx`: title, description and canonical URL.
- `src/app/collections/[handle]/page.tsx`: per-collection title, description and canonical URL.
- `src/app/products/[handle]/page.tsx`: canonical URL, Product and BreadcrumbList JSON-LD.
- `src/components/home/FrameSlider.tsx`: only the active and neighbouring slides load and play; side thumbnails are still images.
- `src/components/home/ReelSlider.tsx`: only the visible reel loads and autoplays.
- `src/components/home/ContactSection.tsx`, `src/components/footer/FooterColumns.tsx`: broken brochure links removed.
- `src/components/footer/FooterSocialHover.tsx`: caption contrast.
- `src/components/ui/testimonial-marquee.tsx`: `role="img"` on the star rating.
- `next.config.ts`: `poweredByHeader: false`.

## New files
- `src/lib/seo/schema.ts`: JSON-LD helpers (Organization, WebSite, Product, BreadcrumbList).
- `AUDIT_REPORT.md`, `SEO_CHECKLIST.md`, `TEST_REPORT.md`, `PERFORMANCE_REPORT.md`, `SECURITY_REPORT.md`, `DEPLOYMENT_CHECKLIST.md`.

## Outstanding decisions for you
1. Keep or delete the tracking API and Delhivery code (no UI uses it now).
2. The Shopify product `products-custom-quote-convex-mirror` is a second copy of `custom-quote-convex-mirror`, and it is in the sitemap with no meta description. Hide or delete it in Shopify (store change, needs your confirmation).
3. Whether the newsletter voucher should save to Shopify (currently it only shows a local message).
