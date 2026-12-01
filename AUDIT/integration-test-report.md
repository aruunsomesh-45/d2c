# Integration test report

| Test ID | Description | Status | Evidence | Notes |
|---|---|---|---|---|
| IT-01 | Product API returns live products | PASS | Pull script saved 13 products; Storefront returned 8 ACTIVE | - |
| IT-02 | Collection API | PASS | Storefront returned the collections | - |
| IT-03 | Variants, inventory, pricing | PASS (partial) | 8 products tracked, quantity 10 (Admin); quantityAvailable 10 (Storefront) | No size or colour variants exist yet |
| IT-04 | Cart creation and checkout URL | PASS | `/api/checkout` returned a Shopify checkoutUrl | Checkout page not checked in a browser |
| IT-05 | Customer creation and tag | BLOCKED | Unit-tested with mocks; no Admin token in the environment | Needs SHOPIFY_ADMIN_ACCESS_TOKEN |
| IT-06 | Enquiry metaobject creation | BLOCKED | Same as IT-05; definition not yet created | Needs token, then `npm run setup:enquiry-definition` |
| IT-07 | Name, phone, email (optional), preference, intent, status, timestamp, separate record per submission | BLOCKED | Unit tests cover the payload; Shopify Admin not checked | Needs IT-05 and IT-06 |
| IT-08 | Order retrieval and status | NOT RUN | No order exists to test against | Do not create test orders without approval |
| IT-09 | Webhook processing (orders/paid) | PARTIAL | Rejections PASS (503 without secret; 401 unsigned); accepted-signature processing NOT RUN | Needs SHOPIFY_WEBHOOK_SECRET and a signed test event |
| IT-10 | Shopify Admin data visible to the owner | NOT RUN | Not checked in Shopify Admin | - |

Verified persistence: **none.** This audit has not written any customer or enquiry record.
