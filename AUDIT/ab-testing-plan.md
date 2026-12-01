# A/B testing plan

**Status: NOT RUN.** No real traffic or analytics access was available. No results are reported here.

| # | Hypothesis | Control | Variation | Primary metric | Secondary metrics | Required events | Duration and sample |
|---|---|---|---|---|---|---|---|
| 1 | An animated hero lifts enquiries | Static hero | Current animated hero | Enquiry submissions per session | Scroll depth, bounce | hero_view, enquiry_submit | 4 weeks; sample size to be estimated from real traffic |
| 2 | A clearer hero headline increases product clicks | Current headline | Alternative headline | Product page click-through | Add-to-cart rate | hero_cta_click, product_view | 2 weeks |
| 3 | Different CTA wording increases checkout starts | "Shop all mirrors" | "Find your mirror" | Checkout starts | Add-to-cart | cta_click, checkout_start | 2 weeks |
| 4 | Interactive product cards beat standard cards | Standard cards | Interactive cards | Add-to-cart rate | Product page views | card_interact, add_to_cart | 3 weeks |
| 5 | The immersive enquiry form beats a standard form | Standard form | Immersive overlay | Completed enquiries | Form abandonment, time to submit | form_open, form_step, enquiry_submit | 4 weeks |
| 6 | Trust signals near the buy button raise conversion | Current layout | Reviews above the buy box | Add-to-cart rate | Checkout starts | trust_view, add_to_cart | 3 weeks |

Tracking is not implemented in the code. Before any test runs, add the events above and a consent-aware analytics setup.
