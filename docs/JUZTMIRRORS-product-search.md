# JUZTMIRRORS | Product search plan
India / 16 December 2026

Use the separate product-copy file for the storefront. Keep scores and research off the product pages. The descriptions use the local product specifications. Both the live store and Shopify API were inaccessible during research, so confirm the catalog before publication.

## Scoring

SEO = product fit (4), purchase specificity (3), evidence of comparable products in search (3). GEO = directly answerable from copy (4), concrete details (3), distinctiveness of the use case (3). These are editorial priorities. They do not measure search volume, current position, ranking difficulty or AI citations. GEO questions are proposed customer language. They need a clear answer rather than literal repetition.

| Product | SEO target | SEO /10 | GEO question | GEO /10 |
|---|---|---:|---|---:|
| Classic | 12-inch convex mirror | 9 | Which black mirror fits above a desk for wide-angle selfies? | 9 |
| Diet Coke | Diet Coke mirror | 10 | Which slim acrylic wall mirror looks like a drinks can? | 9 |
| Instagram | custom Instagram mirror | 10 | Can I preview my handle, song and quote on a 4 x 2 ft mirror? | 10 |
| Custom Quote | custom quote mirror | 9 | Can I choose the words and rim colour for a cafe selfie mirror? | 10 |
| The Weeknd | The Weeknd convex mirror | 8 | Which 18-inch mirror has XO hearts and an After Hours red rim? | 9 |
| BTS | BTS convex mirror | 7 | Which purple mirror shows BTS eras beside an album shelf? | 9 |
| Sabrina Carpenter | Sabrina Carpenter convex mirror | 7 | Which vanity wall mirror features cherries and kiss marks? | 8 |

## What similar searches show

1. [Reawaken Theory](https://www.reawakentheory.in/products/aesthetic-traffic-mirror) leads with traffic-mirror styling. The Classic leads with diameter and desk placement to separate wall decor from road equipment and phone accessories. Use the bedroom placement guide for discovery.
2. [Mayra Homes](https://mayrahomes.co.in/products/diet-coke-mirror) pairs the design name with acrylic. Our copy adds a wardrobe placement cue. The local FAQ says 32 inches tall while the specifications say 36. Resolve the discrepancy before using the height anywhere, including the existing search title.
3. [Forbidden Reflections](https://www.forbiddenreflections.com/collections/instagram-mirror) pairs personalisation with selfie use. Our difference is the URL preview. Verify it on production before advertising it. Keep sample engagement labels beside the preview.
4. [Stashed Culture](https://stashedculture.in/collections/cafe-inspired) presents quote designs for cafe spaces. Lead with what the customer controls. Link from the cafe guide.
5. [MirrorHolics](https://mirrorholics.com/collections/music-mirrors) lists artist and size. Our copy names the red rim and cassette details so shoppers can picture the design. Never imply official endorsement.
6. [KPOPINDIAMERCH](https://www.kpopindiamerch.com/product-page/bts-mirror-vinyl-ver) is an adjacent BTS vinyl-format listing. Our purple curved wall mirror has a different use. Name specific eras and the 18-inch size.
7. [Sabrina Carpenter store](https://storede.sabrinacarpenter.com/en/collections/merch/products/sabrina-carpenter-please-please-please-mirror) shows a handheld product. Distinguish the wall format through placement and curvature. This result provides weak evidence for demand for the exact convex product.

## Reusable copywriting templates

**FAB / Classic and Diet Coke**  
Feature: [shape, material or size]. Advantage: [what changes visually]. Benefit: [where the buyer will use it].  
Draft pattern: “The [product] has [concrete detail]. Try it [place] so [visible result].”

**AIDA / Artist Editions**  
Attention: [artist and colour]. Interest: [recognisable motif]. Desire: [personal scene]. Action: [one styling suggestion].  
Draft pattern: “The [artist] mirror pairs [colour] with [motif]. Hang it [place] to [effect].” Let the existing purchase button do the selling.

**Before–After–Bridge / Personalised**  
Before: [something the buyer already has]. After: [how it appears on the mirror]. Bridge: [what they enter or select].  
Draft pattern: “Turn [personal detail] into [specific product]. Choose [option] and preview [result].” Only include preview where available.

Use two paragraphs, about 35–55 words. No invented endorsements, hidden keyword lists or repeated shipping claims. Read at phone width and check product colour, size and available options.

## Publish and measure

1. Keep existing product handles. Paste each pair of paragraphs into the matching Shopify description. Preview the storefront and confirm the two paragraphs and the full product name. The local development preview uses PREVIEW_PRODUCT_COPY=1 in .env.development.local. Remove that flag or set it to 0 and restart the development server to review Shopify edits. Production retains Shopify priority.
2. Check each real product URL for a 200 response, an indexable robots directive, one self-canonical, a sitemap entry and a crawlable link from a collection. The project already generates product canonicals and Product markup. Confirm the rendered description, availability and price agree with the page. Check the Classic handle aliases for duplicate URLs.
3. Validate with [Rich Results Test](https://search.google.com/test/rich-results). Submit the live sitemap and inspect each canonical in [Search Console](https://search.google.com/search-console). Request indexing once changed pages are live. No indexing request was made during this work.
4. After 28 days compare India non-brand clicks, impressions, CTR and average position by query and landing page against the previous 28 days. Track add-to-cart rate separately. Ask each GEO question monthly, recording the date, service, source URL and factual accuracy. A mention without a link is not a citation.

[Google product guidance](https://developers.google.com/search/docs/appearance/structured-data/product) / [Google AI search guidance](https://developers.google.com/search/docs/appearance/ai-features)
