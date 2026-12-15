# Analytics Architecture — JuztMirrors

- **GTM & GA4 Loader:** `src/app/layout.tsx` loads `NEXT_PUBLIC_GTM_ID` and `NEXT_PUBLIC_GA_MEASUREMENT_ID` via `next/script` (`strategy="afterInteractive"`), with `send_page_view: false` on `gtag('config')` so `AnalyticsTracker` controls SPA route-change `page_view` events without duplicates.
- **Route & UTM Tracker:** `src/components/analytics/AnalyticsTracker.tsx` listens to `usePathname()` and `useSearchParams()`, captures first-touch UTM parameters (`src/lib/analytics/utm.ts`), and pushes deduplicated `page_view` events to `window.dataLayer`.
- **Ecommerce & Deduplication:** `src/lib/analytics/gtag.ts` provides typed GA4 ecommerce helpers (`INR` currency) and `sessionStorage` deduplication for `purchase` events by `transaction_id`.
- **CSP:** `next.config.ts` allows `https://www.googletagmanager.com`, `https://www.google-analytics.com`, `https://*.google-analytics.com`, and `https://analytics.google.com` in `script-src` and `connect-src`.
