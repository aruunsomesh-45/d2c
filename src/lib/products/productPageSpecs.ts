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
  customMirrorSpec?: {
    frameWidthIn: number;
    frameHeightIn: number;
    printableWidthIn: number;
    printableHeightIn: number;
  };
  shippingNote: string;
  returnsNote: string;
  mountingCare: string;
}

export const PRODUCT_PAGE_SPECS: Record<string, ProductPageSpec> = {
  "the-weeknd-artist-edition-convex-mirror": {
    handle: "the-weeknd-artist-edition-convex-mirror",
    sku: "JZM-CVX18-WKD",
    collection: "On Repeat Artist Edition",
    title: "The Weeknd Artist Edition Convex Mirror",
    metaTitle: "The Weeknd Artist Edition Convex Mirror | juztmirrors",
    metaDescription:
      "Shop The Weeknd Artist Edition 18-inch convex mirror by juztmirrors. Features an After Hours-red rim, XO hearts & cassette details for music lovers.",
    imageAltText:
      "juztmirrors The Weeknd 18 inch convex mirror with After Hours-red rim, XO hearts and cassette artwork",
    shortDescription: "After Hours red, right above your speakers.",
    designStory: "XO hearts and cassette tapes line the rim of this 18-inch Weeknd convex mirror.",
    inTheBox: [
      '1 × 18" The Weeknd Convex Mirror',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "After Hours-red rim with printed perimeter graphics",
    shippingNote: "Dispatch dates are confirmed at release.",
    returnsNote: "Contact @juztmirrors or studio WhatsApp within 48 hours for transit issues.",
    mountingCare: "Use the included kit and gently dust the rim with a microfibre cloth.",
  },

  "bts-artist-edition-convex-mirror": {
    handle: "bts-artist-edition-convex-mirror",
    sku: "JZM-CVX18-BTS",
    collection: "On Repeat Artist Edition",
    title: "BTS Artist Edition Convex Mirror",
    metaTitle: "BTS Artist Edition Convex Mirror | juztmirrors India",
    metaDescription:
      "Shop the BTS Artist Edition 18-inch convex mirror at juztmirrors. A purple frame featuring seven-era fandom details for bedrooms & desk setups.",
    imageAltText:
      "juztmirrors BTS 18 inch convex wall mirror with purple frame and seven-era artwork",
    shortDescription: "How many BTS eras can you spot?",
    designStory: "This 18-inch purple convex mirror features details from Wings, Map of the Soul and Proof.",
    inTheBox: [
      '1 × 18" BTS Convex Mirror',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Purple rim with printed era graphics",
    shippingNote: "Dispatch dates are confirmed at release.",
    returnsNote: "Contact @juztmirrors or studio WhatsApp within 48 hours for transit issues.",
    mountingCare: "Mount on a dry wall and dust with a soft microfibre cloth.",
  },

  "sabrina-carpenter-artist-edition-convex-mirror": {
    handle: "sabrina-carpenter-artist-edition-convex-mirror",
    sku: "JZM-CVX18-SBC",
    collection: "On Repeat Artist Edition",
    title: "Sabrina Carpenter Artist Edition Convex Mirror",
    metaTitle: "Sabrina Carpenter Artist Edition Mirror | juztmirrors",
    metaDescription:
      "Shop the Sabrina Carpenter Artist Edition 18-inch convex mirror by juztmirrors. Warm espresso-toned rim with cherries & kiss marks for vanity & bedroom walls.",
    imageAltText:
      "juztmirrors Sabrina Carpenter 18 inch convex mirror with warm rim, cherries and kiss mark graphics",
    shortDescription: "A little Espresso for your vanity.",
    designStory: "Cherries and kiss marks frame this 18-inch Sabrina Carpenter convex mirror.",
    inTheBox: [
      '1 × 18" Sabrina Carpenter Convex Mirror',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Warm espresso and terracotta rim with printed graphics",
    shippingNote: "Dispatch dates are confirmed at release.",
    returnsNote: "Contact @juztmirrors or studio WhatsApp within 48 hours for transit issues.",
    mountingCare: "Mount on a smooth wall and wipe with a damp microfibre cloth.",
  },

  "diet-coke-mirror": {
    handle: "diet-coke-mirror",
    sku: "JZM-DCM-3616",
    collection: "The Originals",
    title: "Diet Coke Mirror",
    metaTitle: "Diet Coke Mirror (32 x 16 in) | juztmirrors India",
    metaDescription:
      "Shop the Diet Coke shaped acrylic mirror (32 x 16 in) at juztmirrors. A silver can silhouette with bold red lettering for bedrooms, desks & studios.",
    imageAltText:
      "juztmirrors Diet Coke shaped wall mirror 32x16 inches with red Diet Coke lettering",
    price: 2499,
    shortDescription: "A silver can, a flash of red and you in the middle.",
    designStory: "This 32 × 16 inch Diet Coke mirror fits beside a wardrobe, with red lettering above and below your reflection.",
    inTheBox: [
      "1 × Diet Coke Mirror (32 × 16 in)",
    ],
    dimensions: "32 × 16 in",
    material: "Optical-grade shatterproof cast acrylic mirror",
    finish: "Laser-cut can silhouette with red printed typography",
    shippingNote: "Ready-to-ship across India.",
    returnsNote: "Contact studio support within 48 hours if damaged in transit.",
    mountingCare: "Mount on a smooth, dry wall and wipe gently around the lettering.",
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
    shortDescription: "Fit more of your room into one selfie.",
    designStory: "The Classic is a 12-inch convex mirror with a slim black rim, sized for the wall above your desk.",
    inTheBox: [
      '1 × 12" Classic Convex Mirror',
      "Wall mounting kit & care card",
    ],
    dimensions: "12 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Black outer rim",
    shippingNote: "Ready-to-ship across India.",
    returnsNote: "Contact studio support within 48 hours if damaged in transit.",
    mountingCare: "Use the mounting kit and wipe with a damp microfibre cloth.",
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
    shortDescription: "Put your inside joke on the wall.",
    designStory: "Choose the words and rim colour for your 18-inch custom quote convex mirror.",
    inTheBox: [
      '1 × 18" Custom Quote Convex Mirror',
      "Wall mounting kit & care card",
    ],
    dimensions: "18 in diameter (convex profile)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Custom rim colour with personalised mirror-face typography",
    customInputLabel: "Your Custom Quote / Café Name & Rim Colour",
    customInputPlaceholder: 'e.g. "Good Vibes Only", Red Rim',
    shippingNote: "Made-to-order custom print, shipped across India.",
    returnsNote:
      "Custom-printed pieces are non-returnable unless damaged in transit or due to a print error.",
    mountingCare: "Use the bracket and wipe gently around your printed quote.",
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
    shortDescription: "Your handle at the top. You in the post.",
    designStory: "Paste your Instagram link to preview your 4 × 2 ft mirror. Add a song or caption if you like.",
    inTheBox: [
      "1 × Instagram Custom Mirror (4 × 2 ft)",
      "Mounting hardware & care card",
    ],
    dimensions: "4 × 2 ft (48 × 24 in)",
    material: "Optical-grade shatterproof acrylic mirror",
    finish: "Custom @handle header with printed Instagram post UI border",
    customInputLabel: "Your Custom @Handle & Location Header",
    customInputPlaceholder: "e.g. @yourhandle • Chennai",
    customMirrorSpec: {
      frameWidthIn: 24,
      frameHeightIn: 48,
      printableWidthIn: 21,
      printableHeightIn: 26.25,
    },
    shippingNote: "Made-to-order large-parcel delivery across India.",
    returnsNote:
      "Custom-handle pieces are non-returnable unless damaged in transit or due to a print error.",
    mountingCare: "Mount on a sturdy wall and wipe gently with a microfibre cloth.",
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
