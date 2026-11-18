import { ShopifyProduct } from "@/types/shopify";

export const MOCK_PRODUCTS: ShopifyProduct[] = [
  {
    id: "gid://shopify/Product/9729747190016",
    title: "Black Dome Mirror [Matte Black]",
    handle: "black-dome-mirror",
    subtitle: "Acrylic wall decor | Made in India",
    description: "A round convex acrylic mirror finished in matte black, made to turn a quiet corner into a conversation. Its curved surface bends the room into a wide, fisheye view, so every glance feels a little more cinematic. Shatterproof, featherlight and made for walls and gallery corners. Designed for people who treat decor as a mood.",
    availableForSale: true,
    productType: "Acrylic wall decor | Made in India",
    tags: ["Bestseller", "Convex", "Dome", "Matte Black", "Trending"],
    priceRange: {
      minVariantPrice: { amount: "1299", currencyCode: "INR" },
      maxVariantPrice: { amount: "1899", currencyCode: "INR" },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: "1999", currencyCode: "INR" },
    },
    mirrorDetails: [
      "High-grade shatterproof acrylic mirror",
      "Convex dome (fisheye) reflection",
      "Matte black finish rim",
      "No drilling needed, adhesive pads included",
    ],
    careInstructions: [
      "Wipe with a soft microfibre cloth",
      "Avoid alcohol and ammonia cleaners",
      "Keep away from direct heat",
    ],
    images: {
      edges: [
        {
          node: {
            url: "/images/hero/hero-convex-mirror.jpg",
            altText: "Black Dome Mirror [Matte Black] in room context",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
            altText: "Black Dome Mirror wide fisheye perspective",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
            altText: "Black Dome Mirror aesthetic reflection",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80",
            altText: "Black Dome Mirror wall gallery layout",
          },
        },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435770",
            title: "12in / Matte Black",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "12in" },
              { name: "Finish", value: "Matte Black" },
            ],
            price: { amount: "1299", currencyCode: "INR" },
            compareAtPrice: { amount: "1999", currencyCode: "INR" },
          },
        },
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435771",
            title: "16in / Matte Black",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "16in" },
              { name: "Finish", value: "Matte Black" },
            ],
            price: { amount: "1599", currencyCode: "INR" },
            compareAtPrice: { amount: "2399", currencyCode: "INR" },
          },
        },
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435772",
            title: "18in / Matte Black",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "18in" },
              { name: "Finish", value: "Matte Black" },
            ],
            price: { amount: "1899", currencyCode: "INR" },
            compareAtPrice: { amount: "2799", currencyCode: "INR" },
          },
        },
      ],
    },
  },
  {
    id: "gid://shopify/Product/9729747190017",
    title: "Black Dome Mirror [Matte Black]",
    handle: "convex-mirror",
    subtitle: "Acrylic wall decor | Made in India",
    description: "A round convex acrylic mirror finished in matte black, made to turn a quiet corner into a conversation. Its curved surface bends the room into a wide, fisheye view, so every glance feels a little more cinematic. Shatterproof, featherlight and made for walls and gallery corners. Designed for people who treat decor as a mood.",
    availableForSale: true,
    productType: "Acrylic wall decor | Made in India",
    tags: ["Bestseller", "Convex", "Dome", "Matte Black", "Trending"],
    priceRange: {
      minVariantPrice: { amount: "1299", currencyCode: "INR" },
      maxVariantPrice: { amount: "1899", currencyCode: "INR" },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: "1999", currencyCode: "INR" },
    },
    mirrorDetails: [
      "High-grade shatterproof acrylic mirror",
      "Convex dome (fisheye) reflection",
      "Matte black finish rim",
      "No drilling needed, adhesive pads included",
    ],
    careInstructions: [
      "Wipe with a soft microfibre cloth",
      "Avoid alcohol and ammonia cleaners",
      "Keep away from direct heat",
    ],
    images: {
      edges: [
        {
          node: {
            url: "/images/hero/hero-convex-mirror.jpg",
            altText: "Black Dome Mirror [Matte Black] in room context",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
            altText: "Black Dome Mirror wide fisheye perspective",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
            altText: "Black Dome Mirror aesthetic reflection",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80",
            altText: "Black Dome Mirror wall gallery layout",
          },
        },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435777",
            title: "12in / Matte Black",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "12in" },
              { name: "Finish", value: "Matte Black" },
            ],
            price: { amount: "1299", currencyCode: "INR" },
            compareAtPrice: { amount: "1999", currencyCode: "INR" },
          },
        },
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435778",
            title: "16in / Matte Black",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "16in" },
              { name: "Finish", value: "Matte Black" },
            ],
            price: { amount: "1599", currencyCode: "INR" },
            compareAtPrice: { amount: "2399", currencyCode: "INR" },
          },
        },
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435779",
            title: "18in / Matte Black",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "18in" },
              { name: "Finish", value: "Matte Black" },
            ],
            price: { amount: "1899", currencyCode: "INR" },
            compareAtPrice: { amount: "2799", currencyCode: "INR" },
          },
        },
      ],
    },
  },
  {
    id: "gid://shopify/Product/9729747190018",
    title: "Diet Coke Silhouette Acrylic Mirror",
    handle: "diet-coke-mirror",
    description: "The viral pop-art silhouette mirror crafted from 3mm cast laser-cut acrylic with high-definition reflective chrome finish. Precision diamond-cut edges with flush wall standoff mounts.",
    availableForSale: true,
    productType: "Beverage Silhouette",
    tags: ["Viral", "Beverage Silhouette", "Pop-Art"],
    priceRange: {
      minVariantPrice: { amount: "1899", currencyCode: "INR" },
      maxVariantPrice: { amount: "2799", currencyCode: "INR" },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: "2499", currencyCode: "INR" },
    },
    images: {
      edges: [
        {
          node: {
            url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
            altText: "Diet Coke Silhouette Mirror living room",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80",
            altText: "Diet Coke Mirror detail reflective angle",
          },
        },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435779",
            title: "24 × 12 inches / Silver Chrome",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "24 × 12 inches" },
              { name: "Finish", value: "Silver Chrome" },
            ],
            price: { amount: "1899", currencyCode: "INR" },
            compareAtPrice: { amount: "2499", currencyCode: "INR" },
          },
        },
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435780",
            title: "48 × 24 inches / Silver Chrome",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "48 × 24 inches" },
              { name: "Finish", value: "Silver Chrome" },
            ],
            price: { amount: "2799", currencyCode: "INR" },
            compareAtPrice: { amount: "3799", currencyCode: "INR" },
          },
        },
      ],
    },
  },
  {
    id: "gid://shopify/Product/9729747190019",
    title: "Amoeba Organic Wavy Wall Mirror",
    handle: "amoeba-wavy-mirror",
    description: "Freeform asymmetrical contour mirror inspired by modernist sculpture. Made with distortion-free 4mm optical acrylic that reflects daylight in soft sculpted contours.",
    availableForSale: true,
    productType: "Organic Wavy",
    tags: ["Minimalist", "Organic Wavy", "Sculptural"],
    priceRange: {
      minVariantPrice: { amount: "2299", currencyCode: "INR" },
      maxVariantPrice: { amount: "3499", currencyCode: "INR" },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: "3299", currencyCode: "INR" },
    },
    images: {
      edges: [
        {
          node: {
            url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
            altText: "Amoeba Organic Wavy Mirror entryway",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80",
            altText: "Amoeba mirror close up texture",
          },
        },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435781",
            title: "24 × 16 inches",
            availableForSale: true,
            selectedOptions: [{ name: "Size", value: "24 × 16 inches" }],
            price: { amount: "2299", currencyCode: "INR" },
            compareAtPrice: { amount: "3299", currencyCode: "INR" },
          },
        },
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435782",
            title: "36 × 24 inches",
            availableForSale: true,
            selectedOptions: [{ name: "Size", value: "36 × 24 inches" }],
            price: { amount: "3499", currencyCode: "INR" },
            compareAtPrice: { amount: "4499", currencyCode: "INR" },
          },
        },
      ],
    },
  },
  {
    id: "gid://shopify/Product/9729747190020",
    title: "DAMN Album Iconic Pop Mirror",
    handle: "damn-album-mirror",
    description: "Bespoke pop-culture collectible mirror celebrating iconic album artistry. Hand-assembled with precision laser typography and anti-shatter acrylic backing.",
    availableForSale: true,
    productType: "Pop-Culture",
    tags: ["Music", "Pop-Culture", "Limited Edition"],
    priceRange: {
      minVariantPrice: { amount: "2299", currencyCode: "INR" },
      maxVariantPrice: { amount: "2999", currencyCode: "INR" },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: "3499", currencyCode: "INR" },
    },
    images: {
      edges: [
        {
          node: {
            url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
            altText: "Pop culture album mirror on brick wall",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
            altText: "Album mirror mood lighting",
          },
        },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435783",
            title: "24 × 24 inches / Frameless",
            availableForSale: true,
            selectedOptions: [{ name: "Size", value: "24 × 24 inches" }],
            price: { amount: "2299", currencyCode: "INR" },
            compareAtPrice: { amount: "3499", currencyCode: "INR" },
          },
        },
      ],
    },
  },
  {
    id: "gid://shopify/Product/9729747190021",
    title: "Velvet Squiggly Full-Length Floor Mirror",
    handle: "velvet-squiggly-floor-mirror",
    description: "Architectural statement mirror wrapped in plush anti-stain velvet upholstery with undulating organic waves. High-grade distortion-free reflection with solid floor-standing kickstand.",
    availableForSale: true,
    productType: "Luxury Sculptural",
    tags: ["Statement", "Full Length", "Velvet"],
    priceRange: {
      minVariantPrice: { amount: "6999", currencyCode: "INR" },
      maxVariantPrice: { amount: "8999", currencyCode: "INR" },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: "11999", currencyCode: "INR" },
    },
    images: {
      edges: [
        {
          node: {
            url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
            altText: "Velvet Squiggly Mirror in luxury bedroom",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
            altText: "Velvet Squiggly mirror angle reflection",
          },
        },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435784",
            title: "60 × 24 inches / Buttercream White",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "60 × 24 inches" },
              { name: "Velvet Tone", value: "Buttercream White" },
            ],
            price: { amount: "6999", currencyCode: "INR" },
            compareAtPrice: { amount: "11999", currencyCode: "INR" },
          },
        },
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435785",
            title: "60 × 24 inches / Midnight Black",
            availableForSale: true,
            selectedOptions: [
              { name: "Size", value: "60 × 24 inches" },
              { name: "Velvet Tone", value: "Midnight Black" },
            ],
            price: { amount: "7499", currencyCode: "INR" },
            compareAtPrice: { amount: "12999", currencyCode: "INR" },
          },
        },
      ],
    },
  },
  {
    id: "gid://shopify/Product/9729747190022",
    title: "Superbad McLovin License Acrylic Mirror",
    handle: "mclovin-license-mirror",
    description: "The ultimate conversation piece for culture collectors. Precision laser engraved Hawaii license with high-gloss mirror surface and integrated hanging cleat.",
    availableForSale: true,
    productType: "Pop-Culture",
    tags: ["Trending", "Gift Favorite", "Pop-Culture"],
    priceRange: {
      minVariantPrice: { amount: "2499", currencyCode: "INR" },
      maxVariantPrice: { amount: "3799", currencyCode: "INR" },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: "3999", currencyCode: "INR" },
    },
    images: {
      edges: [
        {
          node: {
            url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
            altText: "McLovin License Mirror in loft bedroom",
          },
        },
        {
          node: {
            url: "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80",
            altText: "McLovin License Mirror reflective close up",
          },
        },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: "gid://shopify/ProductVariant/51037139435786",
            title: "36 × 24 inches / UV Cured Silver",
            availableForSale: true,
            selectedOptions: [{ name: "Size", value: "36 × 24 inches" }],
            price: { amount: "2499", currencyCode: "INR" },
            compareAtPrice: { amount: "3999", currencyCode: "INR" },
          },
        },
      ],
    },
  },
];

export const TESTIMONIALS = [
  {
    id: "1",
    customerName: "Aarav Sharma",
    handle: "@aaravsharma.design",
    location: "Mumbai",
    rating: 5,
    review: "The convex selfie mirror completely transformed my living room entryway. The wide reflection and matte finish look museum-grade. Packaging had three layers of corner guards!",
    productTitle: "Aesthetic Convex Traffic Mirror",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "2",
    customerName: "Ananya Mehta",
    handle: "@ananyamehta.art",
    location: "Bengaluru",
    rating: 5,
    review: "Obsessed with the Diet Coke silhouette. Everyone who comes over asks where I got it. Super lightweight acrylic so I could hang it with command strips without drilling.",
    productTitle: "Diet Coke Silhouette Mirror",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "3",
    customerName: "Kabir Verma",
    handle: "@kabirv_lens",
    location: "Delhi NCR",
    rating: 5,
    review: "Quality of the reflection is 10/10 — zero warping at all. Delivery to Gurgaon took barely 3 days. juztmirrors is the real deal.",
    productTitle: "Amoeba Organic Wavy Mirror",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "4",
    customerName: "Rhea Sen",
    handle: "@rhea.studio",
    location: "Kolkata",
    rating: 5,
    review: "The squiggly velvet mirror is so luxurious in person! Fabric is soft, stitches are seamless, and it makes every outfit selfie look like a magazine shoot.",
    productTitle: "Velvet Squiggly Floor Mirror",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "5",
    customerName: "Tanvi Patel",
    handle: "@tanvi.spaces",
    location: "Ahmedabad",
    rating: 5,
    review: "The arched wavy mirror adds so much personality to my vanity corner. High quality optical acrylic with zero distortion, fast dispatch, and flawless packaging.",
    productTitle: "Amoeba Organic Wavy Mirror",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "6",
    customerName: "Devrat Joshi",
    handle: "@devrat_arch",
    location: "Hyderabad",
    rating: 5,
    review: "As an architect, I was skeptical about acrylic reflections, but juztmirrors proved me wrong. Distortion-free optical clarity, 5x lighter than glass, and effortless zero-damage mounting.",
    productTitle: "Aesthetic Convex Traffic Mirror",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
  },
];

export const CATEGORIES = [
  {
    title: "Convex & Selfie",
    handle: "convex-selfie",
    description: "Panoramic curved aesthetic mirrors for creative selfies and modern loft spaces.",
    count: 6,
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Beverage Silhouettes",
    handle: "beverage-silhouettes",
    description: "Laser-cut pop silhouettes crafted from mirror acrylic with precision graphic detailing.",
    count: 8,
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Organic Wavy",
    handle: "organic-wavy",
    description: "Freeform asymmetric fluid silhouettes designed to soften modern architectural spaces.",
    count: 12,
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Pop-Culture & Music",
    handle: "pop-culture",
    description: "Tribute mirrors honoring timeless records, cinema, and modern subculture icons.",
    count: 9,
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
  },
];
