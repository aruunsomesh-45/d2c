# Bug fix log

| ID | Severity | Problem | Root cause | Fix | Regression test | Files |
|---|---|---|---|---|---|---|
| BF-01 | P0 | Invoice and webhook signing used a known fallback secret | Hardcoded `DEFAULT_SECRET` literal | Literal removed; secret required (32+ characters); fails closed | invoice-security.test.ts (old literal rejected; missing secret fails) | src/lib/invoice/security.ts, sampleData.ts |
| BF-02 | P0 | Webhook accepted unsigned requests when its secret was unset | Conditional skip of the HMAC check | Refuses with 503 when no secret; 401 when the signature is wrong | webhook-route.test.ts | src/app/api/webhooks/shopify/orders/paid/route.ts |
| BF-03 | P1 | Contact form logged customer email and phone | Console telemetry | Logs only the subject and message length | Code review (no unit test yet) | src/app/api/contact/route.ts |
| BF-04 | P2 | Contact and reviews had no rate limit | Not implemented | Shared rate limiter (5 per 10 minutes per IP) | Rate limit not yet tested for contact or reviews | src/app/api/contact/route.ts, reviews/route.ts |
| BF-05 | P2 | Contact form had no honeypot | Not implemented | Hidden field; silent success for bots | Code review | src/app/api/contact/route.ts |
| BF-06 | P2 | Development dependency vulnerabilities | Outdated transitive packages | `npm audit fix` (non-breaking) | Full suite re-run: 74 PASS; build passes | package-lock.json |
| BF-07 | P1 | Product filters guessed categories from text | Keyword matching ran before the Shopify product type | Shopify product type is authoritative; keywords are the fallback | filters.test.ts (14 tests) | src/lib/productFilters.ts, CollectionCatalog.tsx |
| BF-08 | P2 | Testimonial carousel had been replaced by cards without a request | Earlier change | Carousel restored, showing up to 5 reviews | Typecheck and page render | src/app/products/[handle]/page.tsx, ProductTestimonialSection.tsx |

**Open (not fixed):** contact lead not stored (CQ-7); Razorpay flow does not create Shopify orders (PY-10); no robots.txt or sitemap; three `<h1>` on the homepage.
