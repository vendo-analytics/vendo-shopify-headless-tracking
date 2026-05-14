# Variant B — Mixpanel Direct (legacy)

Forwards Hydrogen analytics events directly to Mixpanel from the browser
using `mixpanel-browser`. Events do NOT pass through Vendo's ingestion API.

Use this variant only if Mixpanel is the customer's sole destination and
they don't want to depend on Vendo's ingest infrastructure. For everything
else, prefer [Variant A — Vendo Ingestion](../vendo-ingestion/README.md).

## Files

| File | Where it goes |
|---|---|
| `VendoTrackingMixpanel.jsx` | `app/components/VendoTrackingMixpanel.jsx` |
| `snippets/root.jsx.diff` | Patch to apply to your `app/root.jsx` |
| `snippets/entry.server.jsx.diff` | Patch to apply to your `app/entry.server.jsx` |

## Env vars

Add to your `.env`:

```
PUBLIC_MIXPANEL_TOKEN=your-mixpanel-project-token
PUBLIC_MIXPANEL_DEBUG=false
```

`PUBLIC_MIXPANEL_DEBUG=true` enables Mixpanel's verbose console logging
(useful in development).

## Dependencies

```bash
npm install mixpanel-browser
```

## Events forwarded

| Hydrogen event | Mixpanel call |
|---|---|
| `page_viewed` | `mixpanel.track('Page Viewed', ...)` |
| `product_viewed` | `mixpanel.track('Product Viewed', ...)` |
| `collection_viewed` | `mixpanel.track('Collection Viewed', ...)` |
| `cart_viewed` | `mixpanel.track('Cart Viewed', ...)` |
| `cart_updated` | `mixpanel.track('Cart Updated', ...)` |

## Identity bridging

Uses Shopify's `_shopify_y` cookie as Mixpanel `distinct_id`. This makes
storefront events stitch to checkout-side server events sent from Shopify
through your Mixpanel destination (e.g. order webhooks → Mixpanel via Vendo
or your own server).

## Verifying

1. Load any page in the storefront.
2. Open Network tab and filter by `api-js.mixpanel.com`.
3. You should see POSTs containing `Page Viewed` and other events.

If `PUBLIC_MIXPANEL_DEBUG=true`, every tracked event also prints to the
browser console.
