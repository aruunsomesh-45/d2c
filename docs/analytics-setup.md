# Analytics Setup Guide

## 1. Environment Variables
Set in `.env.local` and **Vercel → Project Settings → Environment Variables (Production & Preview)**:
- `NEXT_PUBLIC_GTM_ID=GTM-5HDMZVPJ`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-91RG9PM2JZ`

## 2. GTM Configuration
1. Create a **Google Tag** in GTM with your `G-91RG9PM2JZ` Measurement ID (Trigger: **Initialization – All Pages**).
2. Create a **GA4 Event** tag for ecommerce events (`view_item|add_to_cart|begin_checkout|purchase|...`) with **Send Ecommerce data** enabled (Data Layer).
3. Publish the GTM container.

## 3. Verification
- Use **Google Tag Assistant** (`tagassistant.google.com`) or **GA4 → Reports → Realtime** in an Incognito window (with ad-blockers disabled).
