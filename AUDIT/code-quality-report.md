# Code quality report

| # | File | Line | Problem | Severity | Status |
|---|---|---|---|---|---|
| CQ-1 | src/lib/invoice/security.ts | 3-6 | Hardcoded fallback signing secret | P0 | FIXED |
| CQ-2 | src/lib/invoice/security.ts | 107 | Webhook HMAC used the same fallback secret | P0 | FIXED |
| CQ-3 | src/app/api/webhooks/shopify/orders/paid/route.ts | 15-23 | Webhook skipped signature check when the secret was unset (fail-open) | P0 | FIXED |
| CQ-4 | src/app/api/contact/route.ts | 37-40 | Logged customer email and phone to the console | P1 | FIXED |
| CQ-5 | src/app/api/contact/route.ts | all | No rate limit or honeypot | P2 | FIXED |
| CQ-6 | src/app/api/reviews/route.ts | all | No rate limit | P2 | FIXED |
| CQ-7 | src/app/api/contact/route.ts | 37-45 | Contact lead is only logged, not stored, yet the customer is told the team will reply within 24 hours | P1 | OPEN (needs a storage destination) |
| CQ-8 | src/lib/shopify/products.ts | - | Mock catalog merged into live results | P1 | FIXED (earlier session) |
| CQ-9 | src/lib/mockData.ts | - | Mock catalog no longer imported by any code | P3 | OPEN (candidate for deletion, not deleted) |
| CQ-10 | src/components/pdp/ApertureSliderSection.tsx | - | Component no longer imported | P3 | OPEN (candidate for deletion, not deleted) |
| CQ-11 | src/components/testimonials/ProductTestimonialCards.tsx | - | Component no longer imported | P3 | OPEN (candidate for deletion, not deleted) |
| CQ-12 | src/components/hero/Hero.tsx | - | Three `<h1>` elements on the homepage | P2 | OPEN |
| CQ-13 | src/components/home/RoomTransformation.tsx | 25 | Hardcoded "Black Dome Convex Mirror" label | P3 | OPEN |
| CQ-14 | src/app/dev/products/page.tsx | - | Dev-only page ships in the build; returns 404 in production | P3 | Accepted |
| CQ-15 | Lint | - | 3 warnings: `<img>` instead of `next/image` | P3 | OPEN |

Lint: 0 errors, 3 warnings. Typecheck: passes.

Not checked in this pass: unused CSS selectors, duplicate CSS, unused exports across all files. These need a dedicated tool (for example knip or ts-prune) and were not run.
