# Performance report

**Status: NOT RUN for Lighthouse and Core Web Vitals.** No browser was available to measure LCP, INP, CLS or TBT, and Lighthouse is not installed.

Measured:
- Production build: succeeds (`next build`, exit 0): 16 static and 13 dynamic routes.
- Lint: 3 warnings for `<img>` where `next/image` would be used.

Candidates (not measured):
- Hero: the GSAP intro preloads 10 images before starting (capped at 4 seconds).
- Homepage: product images come from the Shopify CDN as plain `<img>` in the reel and the gallery.
- Dependencies: check for duplicate GSAP plugin code in the built bundle.

Next step: run Lighthouse against `next start` and record the scores here.
