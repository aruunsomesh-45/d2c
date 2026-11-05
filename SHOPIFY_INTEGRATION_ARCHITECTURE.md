# JuztMirrors — Headless Shopify Integration Architecture Guide

**Document Type:** Principal Engineering & Shopify Solutions Architecture  
**Author:** Full-Stack & Shopify Solutions Architect  
**Date:** 4 November 2026  
**Connected Store:** `qwqrk9-d0.myshopify.com`  
**API Version:** `2024-01`  
**Status:** Approved Headless Commerce Blueprint  

---

## 1. Executive Architecture Summary

**juztmirrors.** operates on a modern **Headless E-Commerce Architecture**:
- **Presentation Layer (Frontend):** Next.js 16.4.3 (React 19, TypeScript, Tailwind CSS v4, Turbopack) deployed on edge-optimized hosting.
- **Commerce & Order Engine (Backend):** Shopify as the single source of truth for catalog, prices, variants, inventory, customer accounts, and order processing.
- **Data Protocol:** Shopify Storefront GraphQL API for public client-side/edge queries and cart mutations; Shopify Admin GraphQL API restricted exclusively to server-side webhook handlers.
- **Checkout & Payment:** Native Shopify Checkout with integrated Indian payment gateways (Razorpay, UPI, Cards, NetBanking), delivering PCI-DSS Level 1 compliance without frontend liability.

```mermaid
flowchart TD
    subgraph ADMIN["Shopify Admin (Source of Truth)"]
        PRODS["Products & Variants"]
        INVENTORY["Live Inventory"]
        META["Community Metaobjects"]
        MEDIA["Shopify Media CDN"]
    end

    subgraph API["Shopify API Layer"]
        SFAPI["Storefront GraphQL API (Public Token)"]
        ADMINAPI["Admin GraphQL API (Server-Only Secret)"]
        WEBHOOKS["Shopify Event Webhooks"]
    end

    subgraph FRONTEND["Next.js Custom Front-End"]
        ISR["ISR Cache (revalidate: 60s)"]
        CLIENT["Client Components (Navbar, CartDrawer, Marquee)"]
        ROUTER["App Router Dynamic Pages"]
        LOCAL["Client LocalStorage State"]
    end

    subgraph CHECKOUT["Shopify Hosted Checkout"]
        PAY["Razorpay / UPI / Payment Gateways"]
        ORDER["Order Confirmation & Fulfillment"]
    end

    ADMIN -->|Storefront API Access| SFAPI
    ADMIN -->|Event Triggers| WEBHOOKS
    SFAPI -->|GraphQL Queries & Cart Mutations| ISR
    SFAPI -->|Checkout URL Redirect| CHECKOUT
    ISR --> ROUTER
    ROUTER --> CLIENT
    CLIENT <--> LOCAL
    WEBHOOKS -->|On-demand Revalidation| FRONTEND
    CLIENT -->|Checkout Session| CHECKOUT
    CHECKOUT --> PAY --> ORDER
```

---

## 2. API Selection & Architectural Separation of Concerns

To guarantee total security and performance, APIs are strictly isolated according to privilege:

| API Layer | Protocol | Environment | Credentials Used | Primary Responsibilities |
|---|---|---|---|---|
| **Shopify Storefront API** | GraphQL | Client & Edge ISR | `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Product queries, collections, prices, live availability, cart creation, checkout URL handoff, metaobjects |
| **Shopify Admin API** | GraphQL | Server-Only Route Handlers | `SHOPIFY_ADMIN_ACCESS_TOKEN` (Private secret) | Webhook verification, order reconciliation, inventory write-backs, draft orders (NEVER exposed to browser) |
| **Shopify CDN** | HTTPS / HTTP/2 | Edge Assets | Public signed image hashes | High-speed global delivery of product photography, zoom frames, and community gallery media |

---

## 3. Data Flow & Synchronization Lifecycle

### A. Catalog & Inventory Synchronization
1. **Merchant Action:** Product price, description, images, or stock status are modified in Shopify Admin.
2. **Edge Cache (Next.js):** Queries via `shopifyFetch` use Next.js tag-based / time-based cache revalidation (`{ next: { revalidate: 60 } }`).
3. **On-Demand Webhooks (Zero Latency):** For instant updates upon product save:
   - Webhook topic: `products/update`
   - Target route: `https://juztmirrors.com/api/revalidate`
   - Revalidates tag: `revalidateTag("products")`

```mermaid
sequenceDiagram
    autonumber
    actor Merchant as Merchant (Shopify Admin)
    participant Shopify as Shopify Engine
    participant Webhook as Next.js Webhook Route
    participant Cache as Next.js Data Cache
    actor Shopper as Customer Browser

    Merchant->>Shopify: Updates Product Price or Stock
    Shopify->>Webhook: Dispatches 'products/update' Webhook (HMAC signed)
    Webhook->>Webhook: Validates HMAC secret
    Webhook->>Cache: revalidateTag("products")
    Shopper->>Cache: Visits /collections/all
    Cache-->>Shopper: Serves freshly synchronized catalog in <100ms
```

---

## 4. Cart & Checkout Lifecycle

A major security and UX achievement of this architecture is **zero payment card data handling** on the Next.js server while maintaining a custom slide-out bag:

1. **Add to Bag:** Customer clicks "Add to Bag" on `/products/[handle]` or `/collections/all`.
2. **Client State:** Product `id` (Shopify variant GID `gid://shopify/ProductVariant/XXXXX`), title, price, and quantity are staged in `CartContext`.
3. **Persistence:** `localStorage` preserves the cart across browser reloads and multi-page sessions.
4. **Checkout Trigger:** User clicks **PROCEED TO CHECKOUT**.
5. **Mutation:** `createShopifyCheckout` executes the `cartCreate` GraphQL mutation via Storefront API:
   ```graphql
   mutation cartCreate($input: CartInput!) {
     cartCreate(input: $input) {
       cart {
         id
         checkoutUrl
       }
       userErrors {
         field
         message
       }
     }
   }
   ```
6. **Redirect:** The client immediately navigates to `cart.checkoutUrl`, transitioning into Shopify's secure checkout environment with customer discounts, tax calculation, and Razorpay payment options pre-filled.

---

## 5. Media & Image Architecture

- **Host Optimization:** All product and customer testimonial photos are hosted on Shopify's media infrastructure (`cdn.shopify.com`).
- **Next.js Security:** Configured in `next.config.ts`:
  ```ts
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.shopify.com" }
    ]
  }
  ```
- **Responsive Dimensions:** Image URLs utilize Shopify image transformations (`?width=800&crop=center`) to serve optimal resolutions for mobile (390px) and retina displays (1920px).

---

## 6. Environment Variable Configuration

Create `.env.local` for local development and configure identical environment variables in the production hosting dashboard (e.g. Vercel):

```bash
# ==============================================================================
# SHOPIFY STOREFRONT CREDENTIALS (PUBLIC)
# ==============================================================================
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN="qwqrk9-d0.myshopify.com"
NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN="5ddca286bec50702f35e5f3f6463d063"
NEXT_PUBLIC_SHOPIFY_API_VERSION="2024-01"

# ==============================================================================
# SHOPIFY ADMIN & WEBHOOK SECRETS (PRIVATE - SERVER ONLY)
# ==============================================================================
SHOPIFY_ADMIN_ACCESS_TOKEN="shpat_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
SHOPIFY_WEBHOOK_SECRET="shphmac_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
REVALIDATION_SECRET_TOKEN="juztmirrors_revalidate_secure_token_2026"
```

> [!CAUTION]
> Never prefix administrative tokens with `NEXT_PUBLIC_`. Private tokens must never appear in client bundles.

---

## 7. Step-by-Step Merchant Guide: Connecting Shopify

### Step 1: Generate Storefront Access Token
1. Go to **Shopify Admin → Settings → Apps and sales channels → Develop apps**.
2. Click **Create an app** (Name: `JuztMirrors Storefront`).
3. Click **Configure Storefront API scopes**:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_product_inventory`
   - `unauthenticated_read_metaobjects`
   - `unauthenticated_write_checkouts`
   - `unauthenticated_write_customers`
4. Click **Install app** and copy the **Storefront API access token**.

### Step 2: Configure Metaobjects for "Seen in the Wild"
1. Go to **Shopify Admin → Content → Metaobjects → Add definition**.
2. Type name: `community_testimonial`.
3. Add fields: `title`, `customer_image`, `shape` (Choices: `Square`, `Horizontal Rectangle`), `description`, `customer_name`, `instagram_handle`, `destination_url`, `display_order`, `active`.
4. Enable **Storefront API access** on every field.
5. Create entries to populate the live infinite gallery!

---

## 8. Deployment & Operational Testing Matrix

| Component | Target System | Verification Method | Pass Criteria |
|---|---|---|---|
| **Catalog API** | Storefront API GraphQL | Query `/api/2024-01/graphql.json` | 200 OK, valid product nodes |
| **Checkout Mutation** | `cartCreate` Mutation | Click "Proceed to Checkout" | Redirects to `qwqrk9-d0.myshopify.com/cart/c/...` |
| **Metaobject Query** | `metaobjects(type: "community_testimonial")` | Homepage load | Fetches live customer photos |
| **Webhooks** | `products/update` | Save product in Admin | Revalidates cache within 2s |
| **Build Stability** | Next.js Turbopack | `npm run build` | 0 errors across all 18 routes |

---

*Blueprint approved for production implementation.*
