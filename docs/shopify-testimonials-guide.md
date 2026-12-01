# JUST MIRRORS — Product Testimonial System Architecture Guide

## 1. Overview
The Just Mirrors Product Testimonial System is designed to present genuine, product-specific collector feedback across the headless Next.js storefront and Shopify themes.

### Principles:
- **Zero Fabrication**: No fake customer identities, artificial star ratings, or fabricated verification badges.
- **Product Specificity**: Never displays reviews belonging to another category or product.
- **Graceful Invitation**: Displays a community review submission prompt if a product has no published reviews.
- **Moderation Workflow**: Review submissions enter a `pending` state before merchant approval.

---

## 2. Product Mapping & Groupings

Each product is mapped to display exactly three relevant reviews:

| Group | Primary Handles | Typical Review Theme |
|---|---|---|
| **Acrylic Convex Mirrors** | `classic-convex-mirror`, `black-dome-mirror` | Fisheye angle, room-depth expansion, lightweight renter mounting |
| **Diet Coke Mirror** | `diet-coke-mirror` | Crisp pop-art silhouette, silver chrome reflection, bar/café styling |
| **Artistic Mirrors** | `the-weeknd-artist-edition-convex-mirror`, `bts-artist-edition-convex-mirror`, `sabrina-carpenter-artist-edition-convex-mirror`, `damn-album-mirror` | Music & cultural tribute, ambient lighting, studio corner aesthetic |
| **Custom Mirrors** | `custom-quote-convex-mirror`, `instagram-custom-mirror`, `mclovin-license-mirror` | Bespoke vector proofing, typography laser precision, anniversary/gift |

---

## 3. Shopify Admin Setup: Metaobject Architecture

In your Shopify Admin, create a Metaobject definition under **Settings > Custom data > Metaobjects**:

### Metaobject Name: `product_testimonial`
- **Type**: `product_testimonial`
- **Fields**:
  1. `review_title` — Single line text (Required)
  2. `review_content` — Multi-line text (Required)
  3. `customer_name` — Single line text (Optional)
  4. `customer_location` — Single line text (Optional)
  5. `customer_photo` — File (Image reference, optional)
  6. `product_reference` — Product (Reference to the Shopify Product)
  7. `verified_purchase` — True/False (Boolean)
  8. `review_date` — Date (YYYY-MM-DD)
  9. `status` — Single line text with choices: `Active`, `Pending`

### Product Metafield Linking (Alternative / Direct):
Under **Settings > Custom data > Products**:
- **Name**: `Testimonials`
- **Namespace and key**: `custom.testimonials`
- **Type**: Metaobject reference (List of `product_testimonial`)

---

## 4. Headless Next.js Storefront Implementation

1. **Service Layer**: [src/lib/testimonials/testimonialService.ts](file:///c:/Users/aruun/OneDrive/Desktop/d2c1/src/lib/testimonials/testimonialService.ts)
   - Fetches active metaobjects from the Shopify Storefront API GraphQL endpoint.
   - Merges with moderated repository in [data/testimonials/testimonials.json](file:///c:/Users/aruun/OneDrive/Desktop/d2c1/data/testimonials/testimonials.json).
   - Maps each product handle to its exact product testimonials or relevant group reviews.
2. **Product Page Placement**: [src/app/products/[handle]/page.tsx](file:///c:/Users/aruun/OneDrive/Desktop/d2c1/src/app/products/[handle]/page.tsx)
   - Positioned immediately following the product information, specifications and lifestyle banner, prior to "Complete The Look".
3. **Homepage Placement**: [src/app/page.tsx](file:///c:/Users/aruun/OneDrive/Desktop/d2c1/src/app/page.tsx)
   - Replaced the closing CTA band with [HomeTestimonialShowcase.tsx](file:///c:/Users/aruun/OneDrive/Desktop/d2c1/src/components/testimonials/HomeTestimonialShowcase.tsx), providing interactive tabs across all 4 product groupings.
4. **Moderation API**: [src/app/api/reviews/route.ts](file:///c:/Users/aruun/OneDrive/Desktop/d2c1/src/app/api/reviews/route.ts)
   - Accepts customer submissions, stores them in `status: "pending"`, ensuring unvetted content is never automatically displayed.

---

## 5. Shopify Theme Liquid Section

For native Shopify themes (Dawn / OS 2.0), the section is provided at:
[shopify-theme/sections/product-testimonials.liquid](file:///c:/Users/aruun/OneDrive/Desktop/d2c1/shopify-theme/sections/product-testimonials.liquid)

To install:
1. Copy the file into your theme's `sections/` directory.
2. In the Shopify Theme Customizer, open the **Default product** template.
3. Click **Add section** and select **Product Testimonials**.
4. Position it between the product buy box and recommendation blocks.
