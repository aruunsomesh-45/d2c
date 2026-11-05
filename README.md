# juztmirrors. — Contemporary Sculptural & Pop-Art Acrylic Mirrors

A luxury D2C headless e-commerce storefront recreating the aesthetic experience of [Flux Theory](https://www.fluxtheory.in/) with a 3D Three.js scroll-driven Video Ribbon hero, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Shopify Storefront GraphQL API**.

---

## 📁 Project Architecture & Folder Structure

```text
d2c1/
├── prompts/                                    # Architecture specifications, PRDs & design prompts
│   ├── prd.md                                  # Product Requirements Document
│   ├── juztmirrors-shopify-architecture (1).md # Principal Shopify Headless Architecture
│   ├── SHOPIFY_INTEGRATION_ARCHITECTURE.md     # Storefront GraphQL & Webhook Guide
│   └── vante-hero-spec.html                    # Vante Three.js Video Ribbon Hero Spec
├── public/                                     # Static public assets
│   └── vante.html                              # Standalone 3D Video Ribbon Hero
├── src/
│   ├── app/                                    # Next.js App Router routes & APIs
│   │   ├── api/
│   │   │   ├── checkout/route.ts               # Shopify Cart API mutation & checkout handoff
│   │   │   ├── contact/route.ts                # Concierge email & inquiry validation
│   │   │   └── revalidate/route.ts             # On-demand tag & cache revalidation
│   │   ├── collections/[handle]/page.tsx       # Dynamic category & collection pages
│   │   ├── contact/page.tsx                    # Standalone studio contact page
│   │   ├── products/[handle]/page.tsx          # Dynamic product detail & variant selector
│   │   ├── globals.css                         # Design system, typography & Vante styling
│   │   ├── layout.tsx                          # Root layout, fonts, CartProvider, nav & footer
│   │   └── page.tsx                            # Unified flagship home (Hero + Catalog + Story + FAQ)
│   ├── components/                             # Modular UI components
│   │   ├── cards/
│   │   │   └── ProductCard.tsx                 # Dual-image lifestyle hover crossfade & quick-add
│   │   ├── cart/
│   │   │   └── CartDrawer.tsx                  # Slide-out bag, shipping meter & checkout CTA
│   │   ├── home/
│   │   │   ├── VanteHero.tsx                   # 3D Three.js Video Ribbon scroll hero
│   │   │   ├── BestsellersSection.tsx          # Filterable mirror catalogue
│   │   │   ├── BrandStory.tsx                  # Material science comparison table (Acrylic vs Glass)
│   │   │   ├── SeenInTheWild.tsx               # UGC customer reviews & Instagram gallery
│   │   │   ├── FaqAccordion.tsx                # Mounting kit FAQs & transit warranty
│   │   │   └── ContactSection.tsx              # Studio concierge inquiry form
│   │   ├── layout/
│   │   │   ├── AnnouncementBar.tsx             # Free express delivery & transit guarantee ticker
│   │   │   ├── Navbar.tsx                      # Anchor navigation & live bag pill
│   │   │   └── Footer.tsx                      # Policies, newsletter, trust badges & payment icons
│   │   └── product/
│   │       ├── ProductGallery.tsx              # Multi-angle thumbnail switcher & zoom canvas
│   │       └── VariantSelector.tsx             # Size/finish choice, pin code check & Buy Now
│   ├── context/
│   │   └── CartContext.tsx                     # Global cart state, localStorage & checkout orchestration
│   ├── lib/
│   │   ├── shopify/                            # Shopify Storefront API layer
│   │   │   ├── client.ts                       # Typed GraphQL fetch client
│   │   │   ├── queries.ts                      # Product, collection, and metaobject queries
│   │   │   ├── mutations.ts                    # cartCreate, cartLinesAdd, cartLinesUpdate
│   │   │   ├── products.ts                     # Live fetcher with catalogue resilience
│   │   │   └── cart.ts                         # Server-side cart operations
│   │   ├── mockData.ts                         # Complete mirror data, UGC reviews & collections
│   │   └── utils.ts                            # Tailwind merge, clsx & INR currency formatting
│   └── types/
│       └── shopify.ts                          # Strict TypeScript definitions for Storefront API
├── .env.local                                  # Local environment credentials (excluded from git)
├── .env.example                                # Template environment variables
├── next.config.ts                              # Next.js remotePatterns for CDN images
├── package.json                                # Scripts and project dependencies
├── tsconfig.json                               # Strict TypeScript configuration
└── README.md                                   # Project documentation
```

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create `.env.local` (pre-configured with live credentials):
```env
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=qwqrk9-d0.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=5ddca286bec50702f35e5f3f6463d063
NEXT_PUBLIC_SHOPIFY_API_VERSION=2024-01
```

### 3. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 4. Build for Production
```bash
npm run build
npm run start
```
