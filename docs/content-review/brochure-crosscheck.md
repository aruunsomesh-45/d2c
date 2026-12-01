Written for: the Just Mirrors owner and developer, to decide which site copy and product data need changing.

# Brochure and content strategy cross-check

Sources compared:
- **Brochure** ("brochure final.pdf", 10 pages): the printed catalogue and brand story.
- **Content strategy** (`just-mirrors-content-strategy.md`): the proposed site copy and rules.
- **Site**: source code in `src/`, the live Shopify catalogue (`NEXT_PUBLIC_SHOPIFY_*` is set, so live products come from Shopify), and the mock fallback in `src/lib/mockData.ts`.

I could not open Shopify Admin from here, so the live prices and product list are unverified.

## Matches (no change needed)

- **Brand name and handle:** the brochure uses "juztmirrors" with `@juztmirrors`. The site's contact page and footer use the same handle.
- **LinkedIn:** the brochure lists it, and the site has `linkedin.com/company/juztmirrors`.
- **WhatsApp:** on the brochure and on the site (contact page and invoice).
- **Hero headline:** the three-row hero I built uses the existing "Make your room / look like you" line. It keeps one `h1`, as the strategy doc requires. The preloader text is a `<p>`, so it does not add a second H1.

## Conflicts that need an owner decision

| # | Item | Brochure says | Site / strategy says | Suggested action |
|---|---|---|---|---|
| 1 | Diet Coke mirror | 36 × 16 in, ₹2,499, code JZM-DCM-3616 | Mock: "Diet Coke Silhouette Acrylic Mirror", 24×12 ₹1,899 and 48×24 ₹2,799 | Confirm the Shopify listing matches the brochure. |
| 2 | Classic convex | "Classic Convex", 12 in, ₹999, JZM-CVX-12 | Mock: "Black Dome Mirror [Matte Black]", 12in ₹1,299 (compare-at ₹1,999) | Confirm name and price in Shopify. The hero card I removed also showed ₹1,299. |
| 3 | Artist editions | The Weeknd, BTS, Sabrina Carpenter. 18 in convex. "Price to be announced" | Not in the mock catalogue | Confirm whether they are live in Shopify. If so, show "Price to be announced", not a price. |
| 4 | Custom quote mirror | 18 in, ₹1,499, JZM-CVX18-CQT | Custom enquiry flow exists | Confirm the Shopify product or make it an enquiry item. |
| 5 | Instagram custom mirror | 4 × 2 ft, ₹2,999, JZM-IGM-4824 | Not checked | Confirm in Shopify. |
| 6 | How to order | Brochure: "DM @juztmirrors to order" | Site has Shopify cart and checkout | Decide which path is correct. Showing both confuses buyers. |
| 7 | YouTube | Brochure lists YouTube | No YouTube link found in `src/` | Add the link, or remove it from the brochure. |
| 8 | Damage guarantee | Not mentioned | "100% transit damage replacement guarantee" in the layout metadata, the order page, the invoice and the privacy page. The strategy doc says not to publish it unless the policy supports it. | Confirm the policy in writing before keeping it. I did not change it. |
| 9 | Offer code | Not mentioned | REFLECT15 (15% off) in the announcement bar and the lead modal | Confirm the code is active and its terms before keeping it. |
| 10 | Our story | Full six-founder story, IVB Chennai, "wait, hear me out" | No About or story page found | Add a story page. This needs the founders' photo file, which is only in the PDF. |

## Items I changed

- None of the product prices, offers, guarantees or contact details were changed. Each one needs a decision from the owner first, as listed above.
- The homepage hero was rebuilt in the earlier change (`src/components/hero/`). It keeps the existing copy.

## Brochure facts to use when writing copy (verified in the brochure)

- Founded by six friends who met as business students at IVB, Chennai.
- Product names in the brochure: "The Weeknd", "BTS", "Sabrina Carpenter" (Artist Edition), "Diet Coke Mirror", "Classic Convex", "Custom Quote Convex Mirror", "Instagram Custom Mirror".
- Dimensions in the brochure: 18 in diameter convex, 36 × 16 in, 12 in diameter, 4 × 2 ft.
- Brochure taglines are usable as-is: "A silver can, a flash of red, and you in the middle." and "Say it we make it." and "Made for your feed."

## Strategy-doc rules that apply to these changes

- Do not publish a guaranteed proof time, a fixed size range or a damage guarantee until it is confirmed.
- Do not hardcode prices, stock or product descriptions in homepage content. Take them from Shopify.
- Use the verified contact details only.
