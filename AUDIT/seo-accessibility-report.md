# SEO and accessibility report

**Status: PARTIAL, by code inspection only.** No Lighthouse, screen reader or contrast tool was run.

| Item | Result |
|---|---|
| Page titles | Present on the layout and product pages (`generateMetadata`) |
| Meta descriptions | Present on product pages; the homepage uses the layout default |
| Canonical URLs | Set on the layout |
| Open Graph | Set on the layout and product pages |
| robots.txt and sitemap | Not in the project (`public/` has neither) — FAIL |
| Structured data (product, breadcrumb) | Not in the code — FAIL |
| Heading hierarchy | Homepage has three `<h1>` elements in the hero — FAIL |
| Image alt text | Product images use the Shopify alt text or the product title |
| Keyboard navigation and focus | Not verified |
| Reduced motion | Hero, enquiry overlay and reel respect `prefers-reduced-motion` (code) |
| Form errors | Enquiry form shows field-level messages (code) |
| Contrast | Not measured |

Recommended next: add `app/robots.ts` and `app/sitemap.ts`, add Product JSON-LD on product pages, and reduce the hero to one `<h1>`.
