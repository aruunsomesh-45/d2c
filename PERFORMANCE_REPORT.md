# Performance Report: Just Mirrors

Date: 2026-12-05. Measured on the local production build (`next start`) and the live site. Lighthouse 12 with its default mobile simulation; Playwright (Chrome) for the desktop checks.

## 1. Core Web Vitals (lab, mobile simulation)

| Page | LCP (target ≤ 2.5 s) | CLS (target ≤ 0.1) | TBT (proxy for INP) | Performance score | Status |
|---|---|---|---|---|---|
| Home `/` | 8.6 s | 0.34 | 40 ms | 51 | FAIL: LCP and CLS |
| `/collections/all` | 4.8 s | 0 | 40 ms | 82 | FAIL: LCP |
| `/products/classic-convex-mirror` | 3.4 s | 0 | 30 ms | 91 | FAIL: LCP (close) |
| `/contact` | 3.4 s | 0 | 80 ms | 91 | FAIL: LCP (close) |

Desktop (Playwright, no throttling, 1300 × 900): home LCP 570–960 ms, CLS 0.32–0.35. Collection, product and contact LCP 360–490 ms, CLS 0.

INP was not measured directly. Lab INP needs scripted interaction. TBT was low (≤ 80 ms) on every page, so the main thread is not blocked for long. Field data (CrUX) is not available from this environment.

## 2. Root causes found

### 2.1 Home page loaded every reel video at once (FIXED, tested)
- `FrameSlider` rendered three `<video>` elements per slide (past thumbnail, main slide, upcoming thumbnail), so 15 videos, all with `autoPlay`.
- Before: 5 reel files were requested on load, about 19 MB of video (reel-4 7.8 MB, reel-3 4.5 MB, reel-5 3.4 MB, reel-2 2.3 MB, reel-1 1.0 MB).
- Fix: side thumbnails are poster images; the main slide has `autoPlay` removed and `preload` set to `auto` only for the active slide and its neighbours; an effect plays neighbours and pauses the rest.
- After: desktop loads 2 files on load (about 3.3 MB). Mobile loads 2 files (about 3 MB).
- The same change was made in `ReelSlider` (used by the `/frame-slider` page).

### 2.2 Home LCP is the hero heading, which waits for the intro animation (PENDING)
- Lighthouse names the LCP element as the hero `<h1>` ("REFRAME").
- The intro preloads frame images and runs a GSAP timeline before the heading is revealed (`src/components/hero/Hero.tsx`, `preloadImages`, `waitForFonts`). On a slow connection the heading appears late.
- Options: reveal the heading immediately and run the intro on top of it, or set a shorter time limit on the preload wait. This changes the intro you asked me to keep, so it needs your visual approval before changing.

### 2.3 Home layout shift 0.34 (PENDING)
- Measured with `layout-shift` entries: the largest shifts are the hero header card (`.hero-header-img`) during the intro, and `hero-bg.jpg` images being sized as they load.
- The GSAP intro animates layout properties (top, left, width). Animating `transform` instead would avoid shifting layout. Also needs visual approval.

### 2.4 Oversized images (PENDING)
- Lighthouse: "Properly size images" saves about 942 KB; "Defer offscreen images" about 841 KB.
- Shopify product images are loaded at full size. Shopify's CDN accepts a `width` parameter, so the product image URLs could request the size shown on screen. Not changed in this pass.

### 2.5 Large reel videos (PENDING)
- `reel-4.mp4` is 7.8 MB and `reel-3.mp4` is 4.5 MB. Re-encoding them at a lower bitrate would reduce the cost of the first reel. `ffmpeg` is not installed here, so I did not re-encode.

## 3. Bundle analysis

- JavaScript chunks in `.next/static/chunks`: 21 files, 998 KB uncompressed in total.
- Largest chunks: 224 KB, 161 KB, 110 KB, 94 KB, 78 KB.
- These are uncompressed sizes. Served over gzip or Brotli they are smaller (not measured here).
- Unused JavaScript: Lighthouse estimated 26 KiB of unused JavaScript on home. Low priority.
- Libraries: GSAP (used in 4 files), Lenis (1 file), Lucide (39 files). Lenis and GSAP are needed for the scroll experience you asked to keep.
- Removed in this pass: `leaflet` and `@types/leaflet` (only the removed tracking map used them).

## 4. Caching and headers
- HTML: `Cache-Control: public, max-age=0, must-revalidate`, with ISR (`revalidate = 60`) on the home, collection and product pages.
- Static assets are served by Next.js with long-lived cache headers (not separately verified on the live site).
- `X-Powered-By` header removed (`poweredByHeader: false`). Local check: pending a redeploy.

## 5. Third-party scripts
- No analytics or tag manager is installed (see SECURITY_REPORT and AUDIT_REPORT). No third-party scripts were found on the pages checked, apart from Google Fonts and Shopify CDN assets.

## 6. Recommendations, in order
1. Decide on the hero intro change (2.2 and 2.3). This is the largest remaining gain on the home page.
2. Request resized Shopify product images for grids and galleries (2.4).
3. Re-encode `reel-4.mp4` and `reel-3.mp4` at lower bitrate (2.5), or serve them from a CDN with adaptive streaming.
4. Re-run Lighthouse on the deployed site after changes. Lab numbers vary between runs (±3 points).

## 7. Results, before and after

| Measure | Before | After (local build) |
|---|---|---|
| Video bytes requested on home load (desktop) | ~19 MB (all 5 reels) | ~3.3 MB (2 reels) |
| Home transfer, desktop (Playwright, all requests) | ~55 MB | ~6.3 MB |
| Home LCP, Lighthouse mobile | 7.8 s | 8.6 s (within measurement noise; no improvement, the LCP is the hero heading) |
| Home CLS | 0.34 | 0.34 (unchanged; comes from the hero intro, not the videos) |
