# juztmirrors. — Headless Shopify Architecture & Product Flow

**Document type:** Principal engineering architecture  
**Version:** 1.0  
**Date:** 4 November 2026  
**Project:** juztmirrors. custom storefront  
**Status:** Proposed architecture — validate store ownership, payment-provider availability, and content model before production integration.

---

## 1. Executive decision

Build a **headless Shopify storefront**:

- **Frontend:** Existing Next.js App Router + React + TypeScript project.
- **Commerce backend:** One permanent Shopify store, managed through Shopify Admin.
- **Storefront integration:** Shopify Storefront API (GraphQL).
- **Product images and product videos:** Uploaded and managed in Shopify Admin; fetched as media URLs through the Storefront API and rendered by Next.js.
- **Checkout:** Shopify-hosted checkout, with Razorpay activated as the payment provider inside Shopify.
- **Frontend hosting:** Vercel.
- **Contact form:** Next.js server endpoint with validation, spam protection and email delivery. Optionally persist submissions in a database/CRM.
- **Motion:** CSS for simple hover states; GSAP for selected editorial sequences. Do not let multiple animation systems control the same element.

**Important distinction:** Shopify is the source of truth for products, variants, prices, inventory, cart and orders. Next.js is the presentation layer. Do not build a second product database or a second payment flow.

### What “no frontend CDN” means in this architecture

The frontend will not contain manually maintained product image/video URLs or a separate media-hosting workflow. You upload media in Shopify Admin and render the returned URLs.

Shopify-hosted product images are delivered through Shopify's CDN. That delivery is part of Shopify's media system; it is not something the headless frontend can switch off while still using Shopify-hosted media. The frontend simply consumes the URLs returned by Shopify.

---

## 2. System architecture

```mermaid
flowchart TD
    ADMIN["Shopify Admin<br/>Products • Collections • Media • Inventory"]
    SHOPAPI["Shopify Storefront API<br/>GraphQL"]
    NEXT["Next.js App Router<br/>Server Components / Route Handlers"]
    UI["Custom storefront UI<br/>Home • Collection • Product • Cart"]
    MEDIA["Shopify-hosted media URLs<br/>Images • Product videos"]
    CART["Shopify Cart API"]
    CHECKOUT["Shopify-hosted checkout"]
    RZP["Razorpay payment provider<br/>configured in Shopify"]
    ORDER["Shopify Orders / Admin"]

    ADMIN --> SHOPAPI
    SHOPAPI --> NEXT
    NEXT --> UI
    SHOPAPI --> MEDIA
    MEDIA --> UI
    UI --> CART
    CART --> CHECKOUT
    CHECKOUT --> RZP
    RZP --> ORDER
    CHECKOUT --> ORDER
```

### Responsibilities by layer

| Layer | Owns | Must not own |
|---|---|---|
| Shopify Admin | Product records, descriptions, prices, variants, inventory, collections, product media, orders, discounts and payment configuration | Custom page layout and frontend animations |
| Storefront API | Securely exposes storefront product, collection, cart and checkout capabilities | Admin-only operations or private credentials in browser code |
| Next.js | Routing, rendering, SEO, UI, animation, form handling, API orchestration and error states | A competing source of truth for product price or stock |
| Shopify media | Original uploaded product media and media delivery URLs | UI layout or hover behaviour |
| Razorpay | Payment processing through the Shopify payment-provider integration | Product catalogue, cart state or order database |
| Vercel | Builds and hosts the Next.js application | Product or order data ownership |

---

## 3. The product data model

The product catalogue must be structured in Shopify before frontend integration.

### Product fields

| Shopify field | Example | Used by storefront |
|---|---|---|
| Title | Weekend Acrylic Mirror | Card title, product page heading |
| Handle | `weekend-acrylic-mirror` | Product URL |
| Description | Product story and details | Product page |
| Price | ₹1,999 | Card, product page, cart |
| Compare-at price | Optional | Sale display, only when genuine |
| Variants | Size / finish, if applicable | Variant selector |
| SKU | `JZM-WKND-01` | Internal reference |
| Inventory | Shopify inventory quantity/status | Availability state |
| Product type / tags | Shape, collection, edition | Filters and grouping |
| Media | Main image, alternate image, gallery, video | Product card and product page |
| Metafields | Optional structured content | Extra product specifications |

### Media convention

Set a consistent media order and naming convention for every product:

1. **Media 1 — Main image:** the default card image.
2. **Media 2 — Hover image:** alternate room/lifestyle image for the hover state.
3. **Media 3 onward — Gallery:** close-up, side angle, dimensions, installation and lifestyle views.
4. **Video media:** product demonstration or cinematic product clip.

For more explicit control, define product metafields such as:

- `custom.card_main_image` — product reference or file reference.
- `custom.card_hover_image` — product reference or file reference.
- `custom.product_video` — file reference, if needed.
- `custom.dimensions` — text.
- `custom.material` — text.
- `custom.installation_details` — rich text.

**Recommendation:** Start with media ordering if every product follows the same convention. Add metafields only when the content model needs independent control. Do not make the frontend guess which image is the hover image.

### Homepage editorial media

Product media belongs to products. Homepage hero videos, campaign banners and editorial sections should be managed separately using Shopify Files plus a structured content model such as Shopify metaobjects (for example, a `homepage_hero` or `campaign_section` definition). Fetch those fields through the Storefront API when the chosen content model supports them.

---

## 4. Main user journey

```mermaid
flowchart TD
    A["Visitor opens homepage"] --> B["Next.js requests published products and collections"]
    B --> C["Shopify returns product data and media URLs"]
    C --> D["Homepage renders product cards"]
    D --> E["Visitor hovers / taps a card"]
    E --> F["Alternate image and floating info panel animate"]
    F --> G["Visitor opens product detail page"]
    G --> H["Product gallery, variants, price and availability"]
    H --> I["Select variant and quantity"]
    I --> J["Add to Shopify cart"]
    J --> K["Cart drawer refreshes from Shopify cart"]
    K --> L["Proceed to Shopify checkout"]
    L --> M["Choose Razorpay payment method"]
    M --> N["Payment result handled by gateway / Shopify"]
    N --> O["Order appears in Shopify Admin"]
```

### Homepage product-card behaviour

1. Next.js fetches a collection or featured-product list from Shopify.
2. Each product response includes its ID, handle, title, price, availability and media.
3. The card uses the first configured image as the main image.
4. On desktop hover, the alternate image fades or crossfades in.
5. A small floating panel reveals product name, product ID/SKU, price and arrow CTA.
6. On mobile, do not depend on hover. Keep the product information visible or reveal it through a tap-accessible interaction.
7. Selecting the card navigates to `/products/[handle]`.

**Data rule:** Price, availability and product identity must always come from Shopify. Never hardcode live product details into React components.

---

## 5. Product detail and cart flow

### Product detail page

1. Resolve the product by its Shopify handle.
2. Render the product gallery from its Shopify media.
3. Render title, price, description and specifications.
4. Load available variants and their prices/availability.
5. When a variant is selected, update the selected variant ID and any relevant price/availability/media.
6. Add the selected **variant ID** and quantity to the Shopify cart.
7. Show clear loading, success and failure states.

### Cart

Use the Shopify Storefront Cart API as the cart source of truth.

- Create a cart when a visitor first adds an item.
- Store the returned cart ID in a suitable client-side persistence mechanism.
- Add merchandise using Shopify variant IDs.
- Update line quantities and remove lines through cart mutations.
- Re-query or use the returned cart data to update line items and subtotal.
- Handle expired/invalid carts and unavailable variants.
- Do not calculate a final payable amount independently in the browser.

### Checkout

1. Customer clicks Checkout.
2. Frontend requests the current Shopify cart.
3. Frontend reads the Shopify-provided `checkoutUrl`.
4. Customer is redirected to Shopify-hosted checkout.
5. Shopify checkout presents the payment methods enabled for the store.
6. Razorpay processes payment if it is correctly activated and available for the store.
7. Shopify records the resulting order and payment status.

**Never** collect card/UPI credentials in the custom Next.js UI, create a fake “payment successful” screen, or mark an order paid based only on a browser redirect.

---

## 6. Razorpay integration boundary

For this architecture, Razorpay should be configured as a **Shopify payment provider**, not independently bolted onto the custom product page.

Expected setup:

1. Complete Razorpay merchant onboarding and website review.
2. In Shopify Admin, open **Settings → Payments**.
3. Find the available third-party payment providers for the store's country.
4. Select the official Razorpay payment gateway integration if it is listed and eligible.
5. Follow the provider's account-authorisation flow and complete activation.
6. Run test transactions using the supported test process.
7. Confirm the order and payment status in Shopify Admin before enabling live mode.

The standard Razorpay Shopify app flow may use account-owner authorisation rather than manually pasting API keys. Follow the exact current instructions shown by the official app and your Razorpay account; do not assume that a generic Razorpay Key ID/Secret integration is the Shopify plugin setup.

**Important:** Provider availability, onboarding requirements, plan fees and third-party transaction fees can change. Confirm what appears in this particular store's **Settings → Payments** screen. Do not create a custom Razorpay checkout unless the official Shopify provider route is unavailable and a separately reviewed architecture is approved.

---

## 7. Contact form submission flow

The contact form is not a product or checkout operation. Keep it separate.

```mermaid
flowchart TD
    A["Visitor fills contact form"] --> B["Next.js form action / API route"]
    B --> C["Validate fields on server"]
    C --> D{"Valid and not spam?"}
    D -- No --> E["Return field errors / spam rejection"]
    D -- Yes --> F["Send notification email"]
    F --> G["Optional: save lead to CRM/database"]
    G --> H["Return success response"]
    H --> I["Show confirmation to visitor"]
```

### Suggested fields

- Name
- Email
- Phone (optional)
- Subject / enquiry type
- Message
- Consent checkbox where appropriate

### Server-side requirements

- Validate and normalise all fields on the server.
- Add rate limiting and a honeypot or CAPTCHA/Turnstile protection.
- Keep email-provider credentials in server-only environment variables.
- Send the enquiry to the business inbox.
- Return a clear success or error response.
- Do not expose email credentials or private API keys in browser code.
- If lead history is required, persist the submission in a database or CRM with an appropriate retention policy.

**Recommendation:** Implement the form through a Next.js Route Handler or Server Action and an email service. Do not make the browser send email directly.

---

## 8. API and credential boundaries

### Storefront API

Use the Storefront API for:

- Product and collection queries
- Product media and supported metafields/metaobjects
- Cart creation and updates
- Checkout URL handoff

Use a supported, stable API version and review the version on a planned schedule.

### Admin API

Use the Admin API only for trusted server-side operations that genuinely require administrative access, such as selected management tasks or webhooks. The public storefront should not need an Admin API token to display products or create a cart.

### Environment variables

Example names only — fill values from the actual Shopify store and deployment:

```env
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_token
SHOPIFY_API_VERSION=2026-10

# Contact form provider — only if selected
EMAIL_API_KEY=your_server_side_email_key
CONTACT_TO_EMAIL=your_business_inbox
```

Rules:

- Never prefix private secrets with `NEXT_PUBLIC_`.
- Never commit `.env` files.
- Add production values to Vercel environment settings.
- Keep development, preview and production values separate.
- Do not place an Admin API access token in client components or browser bundles.

---

## 9. Recommended Next.js code organisation

Adapt the existing project rather than rebuilding it from scratch.

```text
storefront/
└── src/
    ├── app/
    │   ├── page.tsx
    │   ├── collections/
    │   │   └── [handle]/page.tsx
    │   ├── products/
    │   │   └── [handle]/page.tsx
    │   ├── contact/page.tsx
    │   └── api/
    │       └── contact/route.ts
    ├── components/
    │   ├── cards/
    │   │   └── ProductCard.tsx
    │   ├── product/
    │   │   ├── ProductGallery.tsx
    │   │   └── VariantSelector.tsx
    │   ├── cart/
    │   │   ├── CartDrawer.tsx
    │   │   └── CartLine.tsx
    │   ├── home/
    │   └── layout/
    ├── lib/
    │   ├── shopify/
    │   │   ├── client.ts
    │   │   ├── queries.ts
    │   │   ├── mutations.ts
    │   │   ├── products.ts
    │   │   └── cart.ts
    │   └── validation/
    ├── types/
    └── styles/
```

Keep Shopify GraphQL documents and data mapping inside `lib/shopify`. Components should receive typed product/cart data and focus on rendering.

---

## 10. Shopify setup — recommended sequence

### Step 1 — Confirm the permanent store

1. Sign in to Shopify using the account that owns the store.
2. Confirm the exact `.myshopify.com` domain from the store admin.
3. Confirm the store is not merely a temporary development store that you do not intend to keep.
4. Open **Products** and create one test product.
5. Add a price, status, inventory policy and at least two images.
6. Save, then confirm the product is available to the intended sales channel.

Do not create another store until you know why the products are missing from the store you already created.

### Step 2 — Check the product publishing state

For a product that does not appear:

- Confirm you are in the correct Shopify store.
- Confirm the product is saved and not archived.
- Confirm its status is **Active** when it should be purchasable.
- Confirm it is published/available to the relevant sales channel or headless storefront.
- Confirm the collection includes the product if the homepage is querying a collection.
- Confirm the frontend is using the same store domain and token as the Admin store you checked.

A product existing in Admin does not automatically mean every sales channel can display it.

### Step 3 — Add the Headless sales channel

For a custom Next.js storefront, start with Shopify's **Headless** sales channel where available.

1. Open Shopify Admin → Apps / Sales channels.
2. Find and install the Headless channel.
3. Create a storefront for this Next.js website.
4. Configure the required Storefront API permissions.
5. Generate/copy the relevant Storefront API token shown for that storefront.
6. Save the store domain and token securely in the Next.js server environment.

This is the recommended starting point for a single custom storefront. It avoids creating an unnecessary general-purpose custom app just to read products and manage a cart.

### Step 4 — Understand when a custom Shopify app is needed

A custom app is **not automatically required** for the basic headless storefront.

Create a custom app in the Shopify Dev Dashboard only if you need additional Admin API access, custom backend operations, webhooks, or other app-specific capabilities.

Current general route:

1. Open Shopify Dev Dashboard.
2. Choose **Apps → Create app**.
3. Name the app.
4. Create a version.
5. Configure the required API scopes and app settings.
6. Release the version.
7. Install it on the intended store.
8. Complete the documented authentication flow.
9. Keep all Admin API credentials on the server.

Do not request broad scopes “just in case”. Add only the permissions required by a defined backend feature.

### Step 5 — Upload product media

1. Open **Products** in Shopify Admin.
2. Create/edit a product.
3. Upload the main image first.
4. Upload the alternate hover image second.
5. Add the remaining gallery images.
6. Upload product video as Shopify-hosted product media where appropriate.
7. Add meaningful alt text.
8. Save the product.
9. Confirm the product is Active and published to the storefront.

For homepage/campaign video, manage it as Shopify Files plus a structured content entry rather than attaching it arbitrarily to a product.

### Step 6 — Configure Razorpay

1. Complete Razorpay account setup and required business/website verification.
2. Open Shopify Admin → **Settings → Payments**.
3. View the providers available for the store's country.
4. Select the official Razorpay option if available.
5. Complete the provider's authorisation and activation steps.
6. Test a full checkout and verify the resulting order/payment state in Shopify Admin.
7. Review both Razorpay charges and Shopify third-party transaction fees.

If Razorpay is not listed, stop and verify store country, provider availability, account eligibility and current provider instructions. Do not paste credentials into a random frontend script as a workaround.

### Step 7 — Connect Next.js

1. Add the Storefront API domain, token and API version to local server environment variables.
2. Implement a server-side Shopify GraphQL client.
3. Query one active product and confirm its title, price, variant and media are returned.
4. Query a collection and confirm the expected products are returned.
5. Render the returned image URLs in the existing ProductCard.
6. Add product detail queries.
7. Implement cart mutations and persist the cart ID.
8. Redirect to Shopify's returned checkout URL.
9. Verify the complete journey on desktop and mobile.

### Step 8 — Deploy and verify

1. Add the same server environment variables to Vercel.
2. Deploy a preview build.
3. Test products, image/video loading, variant selection, cart and checkout.
4. Test contact form success, invalid input, spam rejection and email delivery.
5. Test mobile interactions and reduced-motion behaviour.
6. Add production domain and production environment variables.
7. Run a real low-value order only after payment provider and business readiness are confirmed.

---

## 11. Why the products may have disappeared

The supplied progress log confirms that the frontend project was built and a production build passed. It does **not** confirm that a permanent Shopify store, Storefront API token, product publication, or live API connection has been completed.

Likely checks, in order:

1. **Wrong store:** the Shopify admin may be showing a different store from the one used yesterday.
2. **Temporary development store:** confirm the store's lifecycle and ownership.
3. **Product status:** product may be Draft or Archived.
4. **Sales-channel publication:** product may not be available to the Headless storefront.
5. **Collection membership:** homepage collection query may not include the product.
6. **Wrong frontend environment:** local `.env` or Vercel may point to another `.myshopify.com` domain or token.
7. **Token/permissions:** the storefront token may not have the required product listing access.

Do not “fix” this by manually hardcoding product cards. First identify which layer is failing.

---

## 12. Motion and media implementation rules

### Product card interaction

- Main image and hover image are both fetched from Shopify.
- Crossfade between images; avoid a layout shift.
- Floating product panel animates with a small opacity/transform transition.
- Keep product title and price readable and available without hover on touch devices.
- Add keyboard focus behaviour equivalent to hover.
- Respect `prefers-reduced-motion`.

### Video

- Use Shopify-hosted video media when the video belongs to a product.
- Use the returned video source URL and preview image.
- Provide a poster image, muted inline playback where appropriate, and a mobile fallback.
- Lazy-load below-the-fold video.
- Do not autoplay sound.
- Avoid loading multiple large videos at once.

### Animation ownership

- CSS: simple card hover, button states, opacity transitions.
- GSAP: coordinated hero or editorial scroll sequences.
- Framer Motion: use only if a specific React interaction benefits from it.
- Lenis: optional; do not introduce it until native scrolling and accessibility are validated.
- Never let GSAP and CSS/another animation library fight over the same property on the same element.

---

## 13. Stability, security and performance requirements

- Shopify is the only source of truth for price, inventory, variants, cart and orders.
- Use server-side fetching for private tokens and sensitive operations.
- Use the Storefront API for public storefront operations.
- Validate all user input on the server.
- Do not trust payment success based on a query parameter or browser redirect.
- Use Shopify's order/payment state as the authoritative record.
- Add loading, empty, unavailable and error states to product, collection and cart views.
- Cache product/collection reads appropriately; do not cache cart or checkout state as if it were static.
- Revalidate content when products or editorial data change, using a deliberate cache strategy.
- Optimise image sizes and responsive loading.
- Test keyboard navigation, contrast, alt text and reduced motion.
- Keep API versioning explicit and review upgrades deliberately.

---

## 14. Phased implementation plan

| Phase | Work | Acceptance criteria |
|---|---|---|
| 0 — Store audit | Confirm permanent store, domain, ownership, product state and payment-provider region | One verified Shopify store selected |
| 1 — Catalogue setup | Create 2–3 test products, variants, collections and media conventions | Products and media visible in Shopify Admin and published |
| 2 — Storefront API | Configure Headless channel/token and implement server-side GraphQL client | Next.js can fetch a known product and collection |
| 3 — Media rendering | Map Shopify media to card, gallery and video components | Main/hover images and product gallery render from Shopify |
| 4 — Commerce | Implement variant selection, Shopify cart and checkout handoff | Add/update/remove and checkout URL verified |
| 5 — Razorpay | Activate official provider and test checkout | Test order and payment state verified in Shopify |
| 6 — Contact form | Build server validation, spam controls and email delivery | Valid enquiry reaches business inbox; invalid/spam is rejected |
| 7 — QA & launch | Responsive, accessibility, SEO, performance and production verification | Release checklist passes |

### First milestone — do this before further UI work

The first engineering milestone is deliberately small:

1. Confirm the correct permanent Shopify store.
2. Create one Active test product with two images.
3. Set up the Headless sales channel.
4. Fetch that product through the Storefront API from Next.js.
5. Render the two Shopify-returned images in the existing card.

Once this works, the rest of the product catalogue can follow the same data contract.

---

## 15. Existing project status from the supplied progress log

The progress file reports:

- Next.js App Router, React 19 and strict TypeScript project setup.
- Tailwind CSS and GSAP installed.
- Static media currently exists under `storefront/public/assets/`.
- Existing UI components include a cart drawer, cart context, product card and homepage sections.
- The progress log reports `npm run build` passed with zero errors.

These are progress-log claims, not a fresh inspection of the local directory. The log does not yet prove live Shopify product fetching, a working Shopify cart, Razorpay activation, contact form delivery or production checkout.

**Migration recommendation:** Keep the current UI and animation work. Gradually replace static product arrays/assets with typed Shopify data. Do not delete existing assets until the corresponding Shopify media has been uploaded and verified.

---

## 16. Official documentation

- Shopify headless commerce overview: https://shopify.dev/docs/storefronts/headless/overview
- Shopify Headless sales channel: https://shopify.dev/docs/storefronts/headless
- Storefront API reference: https://shopify.dev/docs/api/storefront/latest
- Storefront API media types: https://shopify.dev/docs/api/storefront/latest/interfaces/media
- Shopify custom apps / Dev Dashboard: https://shopify.dev/docs/apps/build/dev-dashboard/create-apps-using-dev-dashboard
- Shopify third-party payment providers: https://help.shopify.com/en/manual/payments/third-party-providers
- Razorpay Shopify integration overview: https://razorpay.com/payment-gateway/
- Razorpay Shopify setup article: https://razorpay.com/blog/how-to-add-payment-gateway-in-shopify/

---

## 17. Decisions still requiring confirmation

- Exact permanent Shopify `.myshopify.com` domain.
- Whether the store already contains products and whether they are Active/published.
- Whether Razorpay appears as an available provider in this store's payment settings.
- Whether product card hover images should always be media item 2 or selected independently using metafields.
- Whether homepage video and campaign sections should be editable in Shopify Admin through metaobjects.
- Which business inbox should receive contact enquiries.
- Whether contact submissions need a database/CRM record in addition to email.

**Architecture sign-off principle:** One Shopify store, one product catalogue, one cart, one checkout, one payment-provider configuration. Next.js owns the experience; Shopify owns commerce.
