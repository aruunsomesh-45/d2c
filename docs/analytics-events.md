# Analytics Events Reference

All events are pushed to `window.dataLayer` via `src/lib/analytics/gtag.ts` with `currency: "INR"`:

- `page_view` (`page_location`, `page_title`)
- `view_item_list` (`item_list_name`, `items`)
- `select_item` (`item_list_name`, `items`)
- `view_item` (`currency`, `value`, `items`)
- `add_to_cart` (`currency`, `value`, `items`)
- `remove_from_cart` (`currency`, `value`, `items`)
- `view_cart` (`currency`, `value`, `items`)
- `begin_checkout` (`currency`, `value`, `coupon`, `items`)
- `add_shipping_info` (`currency`, `value`, `shipping_tier`, `items`)
- `add_payment_info` (`currency`, `value`, `payment_type`, `items`)
- `purchase` (`transaction_id`, `currency`, `value`, `shipping`, `tax`, `coupon`, `items`) — deduplicated per `transaction_id` in `sessionStorage`.
