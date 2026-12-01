# End-to-end test report

**Status: NOT RUN.** Playwright is not installed in this project, and the browser extension was not connected during this audit.

| Journey | Status | Reason |
|---|---|---|
| 1. Homepage (hero, navigation, images, animations, CTAs, footer links) | NOT RUN | No browser automation available |
| 2. Product purchase through Shopify checkout (sandbox payment, order confirmation, Shopify order) | BLOCKED | Needs sandbox payment credentials and a sellable product |
| 3. Lead capture (name, phone, optional email, dropdowns, success, Shopify customer and metaobject) | BLOCKED | Needs SHOPIFY_ADMIN_ACCESS_TOKEN |
| 4. Navigation and edge cases | PARTIAL | Invalid route (404) and missing product are covered by smoke tests; the rest NOT RUN |

To run this: install Playwright (`npm i -D @playwright/test`), provide the Admin token, and set up sandbox payments.
