export interface ProductPageSpec {
  handle: string;
  sku: string;
  collection: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  imageAltText: string;
  isPriceTba?: boolean;
  price?: number;
  shortDescription: string;
  designStory: string;
  inTheBox: string[];
  dimensions: string;
  material: string;
  finish: string;
  customInputLabel?: string;
  customInputPlaceholder?: string;
  shippingNote: string;
  returnsNote: string;
  userManual: {
    beforeMounting: string;
    mounting: string;
    care: string;
  };
  faqs: { q: string; a: string }[];
}

export const PRODUCT_PAGE_SPECS: Record<string, ProductPageSpec> = {
  "the-weeknd-artist-edition-convex-mirror": {
    handle: "the-weeknd-artist-edition-convex-mirror",
    sku: "JZM-CVX18-WKD",
    collection: "On Repeat — Artist Edition",
    title: "The Weeknd — Artist Edition Convex Mirror",
    metaTitle: "The Weeknd Artist Edition Convex Mirror | juztmirrors",
    metaDescription:
      "Shop The Weeknd Artist Edition 18-inch convex mirror by juztmirrors. Features an After Hours-red rim, XO hearts & cassette details for music lovers.",
    imageAltText:
      "juztmirrors The Weeknd 18 inch convex mirror with After Hours-red rim, XO hearts and cassette artwork",
    isPriceTba: true,
    shortDescription:
      "XO hearts, cassette tapes, and an After Hours-red rim on an 18-inch wide-angle convex mirror.",
    designStory:
      "Part of the On Repeat / 01 Artist Edition series, this 18-inch curved mirror pairs an After Hours-red rim with XO hearts, Dawn FM, Starboy, and retro cassette motifs around the perimeter—built for bedrooms, listening corners, and studio walls.",
    inTheBox: [
      '1 × 18" The Weeknd Convex Mirror (JZM-CVX18-WKD)',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "After Hours-red rim with printed perimeter graphics",
    shippingNote: "Artist Edition — dispatch timeline confirmed at release.",
    returnsNote: "Contact @juztmirrors or studio WhatsApp within 48 hours for transit issues.",
    userManual: {
      beforeMounting:
        "Unbox on a flat, soft surface. Keep any protective front film on until positioned.",
      mounting:
        "Mount on a clean, dry, smooth wall using the included wall mounting hardware.",
      care:
        "Wipe gently with a soft microfibre cloth and plain water or mild ammonia-free cleaner. Avoid pressing on perimeter artwork or using abrasive/alcohol cleaners.",
    },
    faqs: [
      {
        q: "What size is The Weeknd Artist Edition mirror?",
        a: "It has an 18-inch diameter with an outward-curving convex profile.",
      },
      {
        q: "How do I mount it on my wall?",
        a: "Mount on a clean, dry, smooth wall using the included wall mounting hardware.",
      },
    ],
  },

  "bts-artist-edition-convex-mirror": {
    handle: "bts-artist-edition-convex-mirror",
    sku: "JZM-CVX18-BTS",
    collection: "On Repeat — Artist Edition",
    title: "BTS — Artist Edition Convex Mirror",
    metaTitle: "BTS Artist Edition Convex Mirror | juztmirrors India",
    metaDescription:
      "Shop the BTS Artist Edition 18-inch convex mirror at juztmirrors. A purple frame featuring seven-era fandom details for bedrooms & desk setups.",
    imageAltText:
      "juztmirrors BTS 18 inch convex wall mirror with purple frame and seven-era artwork",
    isPriceTba: true,
    shortDescription:
      "A purple frame with room for seven eras of fandom on an 18-inch convex mirror.",
    designStory:
      "Part of On Repeat / 02, this 18-inch convex mirror features a purple frame accented with ARMY 7, Wings, Map of the Soul, Proof, and character motifs around the outer ring—giving fans a wide-angle mirror for bedrooms and vanity corners.",
    inTheBox: [
      '1 × 18" BTS Convex Mirror (JZM-CVX18-BTS)',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Purple rim with printed era graphics",
    shippingNote: "Artist Edition — dispatch timeline confirmed at release.",
    returnsNote: "Contact @juztmirrors or studio WhatsApp within 48 hours for transit issues.",
    userManual: {
      beforeMounting:
        "Unbox on a flat, soft surface. Keep any protective front film on until positioned.",
      mounting:
        "Mount on a flat, dust-free wall using the included wall mounting hardware.",
      care:
        "Dust with a dry microfibre cloth; spot-clean the mirror face gently without harsh chemicals or rubbing printed rim details.",
    },
    faqs: [
      {
        q: "What size is the BTS Artist Edition mirror?",
        a: "It measures 18 inches in diameter with a curved convex surface.",
      },
      {
        q: "How do I clean it safely?",
        a: "Use a soft microfibre cloth and plain water; avoid alcohol, ammonia, or abrasive wipes.",
      },
    ],
  },

  "sabrina-carpenter-artist-edition-convex-mirror": {
    handle: "sabrina-carpenter-artist-edition-convex-mirror",
    sku: "JZM-CVX18-SBC",
    collection: "On Repeat — Artist Edition",
    title: "Sabrina Carpenter — Artist Edition Convex Mirror",
    metaTitle: "Sabrina Carpenter Artist Edition Mirror | juztmirrors",
    metaDescription:
      "Shop the Sabrina Carpenter Artist Edition 18-inch convex mirror by juztmirrors. Warm espresso-toned rim with cherries & kiss marks for vanity & bedroom walls.",
    imageAltText:
      "juztmirrors Sabrina Carpenter 18 inch convex mirror with warm rim, cherries and kiss mark graphics",
    isPriceTba: true,
    shortDescription:
      "Cherries, kiss marks, and a little Espresso around the rim of an 18-inch convex mirror.",
    designStory:
      "Part of On Repeat / 03, this 18-inch curved mirror pairs a warm terracotta-espresso rim with cherries, kiss marks, and Short n' Sweet / Espresso motifs—made for vanity corners, dressing walls, and mirror selfies.",
    inTheBox: [
      '1 × 18" Sabrina Carpenter Convex Mirror (JZM-CVX18-SBC)',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Warm espresso/terracotta rim with printed graphics",
    shippingNote: "Artist Edition — dispatch timeline confirmed at release.",
    returnsNote: "Contact @juztmirrors or studio WhatsApp within 48 hours for transit issues.",
    userManual: {
      beforeMounting:
        "Unbox on a flat, soft surface. Keep any protective front film on until positioned.",
      mounting:
        "Mount on a smooth, dry wall using the included wall mounting hardware.",
      care:
        "Clean gently using a soft microfibre cloth and water; avoid ammonia, alcohol, or abrasive wipes.",
    },
    faqs: [
      {
        q: "What are the dimensions of this mirror?",
        a: "It has an 18-inch diameter with a wide-angle convex profile.",
      },
      {
        q: "Where does it work best?",
        a: "Above a vanity desk, beside a wardrobe, or on a bedroom feature wall.",
      },
    ],
  },

  "diet-coke-mirror": {
    handle: "diet-coke-mirror",
    sku: "JZM-DCM-3616",
    collection: "The Originals",
    title: "Diet Coke Mirror",
    metaTitle: "Diet Coke Mirror (36 x 16 in) | juztmirrors India",
    metaDescription:
      "Shop the Diet Coke shaped acrylic mirror (36 x 16 in) at juztmirrors. A silver can silhouette with bold red lettering for bedrooms, desks & studios.",
    imageAltText:
      "juztmirrors Diet Coke shaped wall mirror 36x16 inches with red Diet Coke lettering",
    price: 2499,
    shortDescription:
      "A silver can, a flash of red, and you in the middle—sized at 36 × 16 inches.",
    designStory:
      'Cut in the silhouette of a tall silver can, this 36 × 16 inch wall mirror features bold red "Diet Coke" lettering across the top curve and "NO SUGAR NO CALORIES" near the base. Its tall, narrow proportions fit easily beside wardrobes, behind desks, or on bedroom feature walls.',
    inTheBox: [
      "1 × Diet Coke Mirror (36 × 16 in, SKU: JZM-DCM-3616)",
      "Adhesive mounting strips & care card",
    ],
    dimensions: "36 × 16 in",
    material: "Optical-grade shatterproof cast acrylic mirror",
    finish: "Laser-cut can silhouette with red printed typography",
    shippingNote: "Ready-to-ship across India.",
    returnsNote: "Contact studio support within 48 hours if damaged in transit.",
    userManual: {
      beforeMounting:
        "Clean and dry the wall surface thoroughly. Keep any protective front film on until positioned.",
      mounting:
        "Mount flat against an even, smooth painted or tiled wall to prevent optical flex.",
      care:
        "Wipe with a clean microfibre cloth and plain water; avoid scrubbing over the red printed lettering or using harsh chemicals.",
    },
    faqs: [
      {
        q: "How big is the Diet Coke Mirror?",
        a: "It measures 32 inches tall by 16 inches wide.",
      },
      {
        q: "Can I mount it on any wall?",
        a: "Works best on clean, dry, smooth painted or tiled walls; avoid damp or flaking surfaces.",
      },
    ],
  },

  "classic-convex-mirror": {
    handle: "classic-convex-mirror",
    sku: "JZM-CVX-12",
    collection: "The Originals",
    title: "Classic Convex",
    metaTitle: "Classic Convex Mirror (12 in) | juztmirrors India",
    metaDescription:
      "Shop the 12-inch Classic Convex mirror by juztmirrors. A compact black-rimmed curved mirror that brings a wide-angle view to bedrooms & desk corners.",
    imageAltText:
      "juztmirrors Classic Convex 12 inch round mirror with black rim mounted on wall",
    price: 999,
    shortDescription:
      "A little curve brings the whole room into view—compact 12-inch diameter.",
    designStory:
      "A clean, minimal 12-inch convex mirror finished with a slim dark rim. Its outward curve captures a wide-angle view of your room, making it an easy fit above study desks, bookshelves, or gallery walls.",
    inTheBox: [
      '1 × 12" Classic Convex Mirror (JZM-CVX-12)',
      "Wall mounting kit & care card",
    ],
    dimensions: "12 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Black outer rim",
    shippingNote: "Ready-to-ship across India.",
    returnsNote: "Contact studio support within 48 hours if damaged in transit.",
    userManual: {
      beforeMounting: "Unbox on a soft surface and check wall alignment.",
      mounting: "Mount on a smooth, dry wall using the included mounting hardware.",
      care:
        "Wipe gently with a soft microfibre cloth and plain water; never use ammonia or abrasive cleaners.",
    },
    faqs: [
      {
        q: "Why does a convex mirror look curved?",
        a: "The outward curve gives a wide-angle reflection, capturing more of your room in a compact 12-inch frame.",
      },
      {
        q: "Where does it fit best?",
        a: "Above a desk, on narrow wall pillars, or grouped in a gallery wall.",
      },
    ],
  },

  "custom-quote-convex-mirror": {
    handle: "custom-quote-convex-mirror",
    sku: "JZM-CVX18-CQT",
    collection: "The Custom Edit",
    title: "Custom Quote Convex Mirror",
    metaTitle: "Custom Quote Convex Mirror (18 in) | juztmirrors India",
    metaDescription:
      "Personalise an 18-inch Custom Quote Convex Mirror at juztmirrors. Add your favourite phrase, inside joke, or café name on a bold curved wall mirror.",
    imageAltText:
      "juztmirrors 18 inch Custom Quote Convex Mirror with red rim and personalised text",
    price: 1499,
    shortDescription:
      "Say it, we make it—an inside joke, a favourite phrase, or your café name on an 18-inch convex mirror.",
    designStory:
      "Built on our 18-inch wide-angle convex silhouette, this custom edition puts your chosen text directly on the mirror face. Ideal for bedrooms, studio entrances, and cafés looking for a recognisable photo corner.",
    inTheBox: [
      '1 × 18" Custom Quote Convex Mirror (JZM-CVX18-CQT)',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Custom rim colour with personalised mirror-face typography",
    customInputLabel: "Your Custom Quote / Café Name & Rim Colour",
    customInputPlaceholder: 'e.g. "Good Vibes Only" — Red Rim',
    shippingNote: "Made-to-order custom print — shipped across India.",
    returnsNote:
      "Custom-printed pieces are non-returnable unless damaged in transit or due to a print error.",
    userManual: {
      beforeMounting: "Unbox carefully and verify custom print before mounting.",
      mounting: "Mount on a clean, dry wall using the included wall bracket/hook.",
      care:
        "Use a dry or lightly dampened microfibre cloth; avoid rubbing directly over custom printed lettering with harsh cleaners.",
    },
    faqs: [
      {
        q: "How do I submit my custom quote?",
        a: "Enter your desired quote and rim colour above before adding to cart, or reach out via @juztmirrors / studio concierge.",
      },
      {
        q: "Are custom-printed mirrors returnable?",
        a: "Custom-printed pieces are made to order and are non-returnable unless damaged in transit or due to a print error.",
      },
    ],
  },

  "instagram-custom-mirror": {
    handle: "instagram-custom-mirror",
    sku: "JZM-IGM-4824",
    collection: "The Custom Edit",
    title: "Instagram Custom Mirror",
    metaTitle: "Instagram Custom Mirror (4 x 2 ft) | juztmirrors India",
    metaDescription:
      "Order the 4 x 2 ft Instagram Custom Mirror from juztmirrors. Features your own handle at the top and a full-length reflection—built for cafés & studios.",
    imageAltText:
      "juztmirrors 4x2 ft Instagram Custom Mirror with personalised handle header in a cafe",
    price: 2999,
    shortDescription:
      "Made for your feed—your own handle at the top, your reflection in the post, sized at 4 × 2 ft.",
    designStory:
      "Designed as a 4 × 2 ft Instagram post frame, this full-height mirror displays your custom handle and header at the top with post icons along the bottom border. Built for cafés, pop-ups, salons, and creative bedrooms.",
    inTheBox: [
      "1 × Instagram Custom Mirror (4 × 2 ft, SKU: JZM-IGM-4824)",
      "Mounting / setup hardware & care card",
    ],
    dimensions: "4 × 2 ft (48 × 24 in)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Custom @handle header with printed Instagram post UI border",
    customInputLabel: "Your Custom @Handle & Location Header",
    customInputPlaceholder: "e.g. @yourcafe • Bengaluru",
    shippingNote: "Made-to-order large-parcel delivery across India.",
    returnsNote:
      "Custom-handle pieces are non-returnable unless damaged in transit or due to a print error.",
    userManual: {
      beforeMounting: "Unbox on a flat surface and verify your custom @handle print.",
      mounting:
        "Place on a level floor or mount flat against a sturdy wall using the included hardware.",
      care:
        "Wipe gently with a soft microfibre cloth and plain water; avoid abrasive cloths or chemical sprays near the printed UI header and footer.",
    },
    faqs: [
      {
        q: "Can I customise the @handle and location name?",
        a: "Yes, this piece is made to display your own handle and location header at the top.",
      },
      {
        q: "How big is the Instagram Custom Mirror?",
        a: "It measures 4 × 2 ft (48 × 24 inches) for full-length reflections.",
      },
    ],
  },
};

export function getProductPageSpec(handle: string): ProductPageSpec | null {
  const key = handle.toLowerCase();
  if (PRODUCT_PAGE_SPECS[key]) return PRODUCT_PAGE_SPECS[key];
  if (key === "convex-mirror" || key === "black-dome-mirror") {
    return PRODUCT_PAGE_SPECS["classic-convex-mirror"];
  }
  return null;
}
