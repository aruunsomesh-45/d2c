# SEO Checklist: Just Mirrors

Date: 2026-12-05. Live checks run against https://www.juztmirrors.in (before this batch of changes was deployed) and a local production build (after them).
Status: PASS / FAIL / FIXED / PENDING / BLOCKED / NOT APPLICABLE, as defined in the audit brief.

## A. Technical SEO

| Item | Status | Evidence / verification | Priority |
|---|---|---|---|
| robots.txt accessible and valid | PASS | 200; allows `/`, disallows `/api/`, `/checkout`, `/order-confirmation`, `/invoice`, `/dev/`; lists the sitemap | High |
| sitemap.xml accessible and valid | PASS | 200; 15 URLs; all return 200 | High |
| Duplicate product URL in sitemap | BLOCKED | `/products/products-custom-quote-convex-mirror` is a second copy of `custom-quote-convex-mirror`, with no meta description. Fix is a Shopify change (hide or delete the product). Needs your confirmation | High |
| Canonical URLs on indexable pages | FIXED (local, not deployed) | Live: missing on home, collections, contact, about, product pages. Added `alternates.canonical` to each. Verified on local production build | High |
| Canonical on policy pages | PASS | Present and self-referencing | — |
| noindex on 404 pages | PASS | `/nope-page-xyz` and `/blog` return 404 with `noindex` | Medium |
| Broken internal links | FIXED | The footer and contact section linked to `/brochure/juztmirrors-brochure.pdf`, which does not exist. Both links removed. All other internal links on home return 200 | High |
| Redirect chains | PASS | No redirects found from the sitemap or home page links | — |
| HTTPS and HSTS | PASS | `Strict-Transport-Security: max-age=63072000` | High |
| Trailing slash consistency | PASS | No trailing-slash variants found | Medium |
| Parameterised duplicate URLs | NOT APPLICABLE | Filters are client-side; no query-string pages are indexed | — |
| Important pages internally linked | PASS | Home links to collections, contact and policy pages | Medium |

## B. Metadata

| Page | Title | Description | Canonical | OG / Twitter | Status |
|---|---|---|---|---|---|
| Home `/` | Brand title (shared with shop and contact on live) | Present (155 chars) | FIXED (local) | Present | Title is distinct on shop and contact now (local). Home keeps the brand title |
| `/collections/all` | Was the home title on live | Present | FIXED (local): own title and description | Present | Duplicate title fixed (local) |
| `/collections/[handle]` | Generic | Generic or collection description | FIXED (local) | Present | Title and description now use the collection name |
| `/contact` | Was the home title on live | Present | FIXED (local): own title | Present | Duplicate title fixed (local) |
| `/about` | "About Us — juztmirrors." | Present (106 chars) | FIXED (local) | Present | PASS after canonical |
| Product pages (8) | Unique product titles | Unique (147–166 chars) | FIXED (local) | Present with product image | Descriptions unique; canonical added |
| Policy pages (4) | Unique | Unique (149–162 chars) | PASS | Present | PASS |
| `/checkout` | Present | 54 chars | Missing | Present | PENDING: add `noindex` (checkout is already `Disallow`ed in robots.txt) |
| `/custom-mirrors` | 404 | — | — | — | PENDING: decide whether to build the custom landing page (see section D) |

H1 headings:
- Home has three `<h1>` elements (`REFRAME`, `SELF &`, `SPACE`) from `src/components/hero/Hero.tsx`. PENDING. Merging them into one H1 changes the GSAP animated markup and the CSS selectors `.hero-header-row h1`. Needs a visual check before change.
- All other checked pages have exactly one H1.

Image alt text: no `<img>` without `alt` found on the pages checked (`imgNoAlt = 0`).

## C. Structured data (JSON-LD)

| Schema | Where | Status | Notes |
|---|---|---|---|
| Organization | Root layout (every page) | FIXED (local) | `name`, `url`, `logo` only. No address, phone or email were invented |
| WebSite | Root layout | FIXED (local) | `name`, `url` |
| Product | Product pages | FIXED (local) | `name`, `description`, `image`, `url`, `sku` (when set), `brand`, and `offers` with `price`, `priceCurrency` (INR), `availability` (InStock / OutOfStock / PreOrder), `itemCondition`. No ratings or reviews |
| BreadcrumbList | Product pages | FIXED (local) | Home → Shop → product |
| Article | Blog | NOT APPLICABLE | There is no blog in the codebase |
| FAQPage | FAQ section on home | PENDING | Eligible content exists, but Google restricts FAQ rich results to certain sites. Decide whether to add |
| Offer details | Product pages | FIXED (local) | Price and currency come from the Shopify variant |

Validation: JSON parsed without error on home and two product pages (regular and pre-order). Rich Results Test not run (requires Google's service, which I did not use).

## D. Keyword and content plan (Phase 4)

Primary search intents and the page that should answer each:

| Keyword theme | Intent | Target page | Current status |
|---|---|---|---|
| Acrylic wall mirrors / custom acrylic mirrors | Commercial, custom | `/contact` (quote flow) and a dedicated custom-mirror page | Quote flow exists. No dedicated custom-mirror landing page (`/custom-mirrors` is 404). PENDING |
| Convex decorative mirrors / convex selfie mirror | Commercial | `/collections/convex-selfie` | Live. Titles and descriptions unique |
| Aesthetic / decorative mirrors for bedroom | Commercial, inspiration | `/collections/all` and home | Shop title now distinct (local) |
| Diet Coke mirror | Branded product | `/products/diet-coke-mirror` | Live. Unique title and description |
| Pinterest-inspired room decor | Inspiration | Home (reels and gallery) | Gallery is video-led; no crawlable text for the theme. PENDING |
| Unique wall decor | Commercial | Home | Covered by home copy |

Actions proposed (content decisions, not made in this pass):
1. Write a 300–500 word introduction for `/collections/all` (currently 1 line of copy).
2. Add a dedicated custom-mirror page explaining the process, sizes, pricing approach, and a quote CTA, with FAQs.
3. Add descriptive alt text for lifestyle images on the home page (they are not all tagged).
4. Blog: none exists. Plan 3 clusters first (room-styling with mirrors, care and installation, custom-design process), each with 1 pillar and 3 supporting posts.

Avoid: keyword stuffing; duplicate product descriptions across the artist-edition products (they share structure, so each needs its own story).

## E. Verification methods
- Metadata and canonical: fetch each live URL and parse `<title>`, `<meta name="description">`, `<link rel="canonical">`.
- JSON-LD: parse every `application/ld+json` block with `JSON.parse`.
- Links: fetch every sitemap URL and every internal link on the home page.
- Local checks run against `next start` (production build).
