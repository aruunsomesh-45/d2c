# Bug & Hardening Report — Just Mirrors

| ID | Severity | Area | Summary | Status |
|---|---|---|---|---|
| BUG-001 | P2 | `next.config.ts` | Missing HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`). | Open |
| BUG-002 | P2 | `src/app/api/invoice/[invoiceId]/download/route.ts` | Customer/order fields interpolated directly into HTML response without `escapeHtml()`. | Open |
| BUG-003 | P3 | `src/app/dev/**` | Development preview routes (`/dev/products`, `/dev/testimonial-marquee`, `/dev/track-preview`) are accessible in production builds. | Open |
| BUG-004 | P3 | `src/lib/enquiry/rateLimit.ts` | In-memory rate limiter resets across serverless cold starts/instances. | Open |
| QA-BLOCK-01 | P1 (Env) | `.env.local` / Playwright | `@playwright/test` is not installed in `package.json`, and automated Razorpay Test Mode / Shopify sandbox E2E execution requires test credentials. | Blocked |
