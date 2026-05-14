# Variant A — Vendo Ingestion (recommended)

Routes Hydrogen analytics events through Vendo's ingest API. Vendo handles
destination routing server-side, so the same integration can power Mixpanel,
OneSignal, Segment, BigQuery, etc. without changes to the Hydrogen code.

## Files

| File | Where it goes |
|---|---|
| `VendoTrackingIngestion.jsx` | `app/components/VendoTrackingIngestion.jsx` |
| `snippets/root.jsx.diff` | Patch to apply to your `app/root.jsx` |
| `snippets/entry.server.jsx.diff` | Patch to apply to your `app/entry.server.jsx` |

## Env vars

Add to your `.env`:

```
PUBLIC_VENDO_INGEST_HOST=https://track.your-domain.com
PUBLIC_VENDO_WRITE_KEY=your-vendo-write-key
```

Vendo's onboarding team provides both values.

## Dependencies

None. The Vendo SDK loads asynchronously at runtime from
`${PUBLIC_VENDO_INGEST_HOST}/v1/sdk.js`. No npm install required.

## Events forwarded

| Hydrogen event | Vendo call |
|---|---|
| `page_viewed` | `vendo.page()` |
| `product_viewed` | `vendo.track('Product Viewed', ...)` |
| `collection_viewed` | `vendo.track('Collection Viewed', ...)` |
| `cart_viewed` | `vendo.track('Cart Viewed', ...)` |
| `cart_updated` | `vendo.track('Cart Updated', ...)` |

## Identity bridging

On first event after the `_shopify_y` cookie is set, the tracker calls
`vendo.identify(null, { shopify_visitor_id, device_id })`. This ties the
Vendo `anonymousId` to the Shopify visitor ID, so server-side events from
Shopify (order webhooks, checkout events) stitch to the same Vendo profile.

## Verifying

1. Load any page in the storefront.
2. Open Network tab and filter by your ingest host.
3. You should see a `POST /collect` with a batch containing `page` and any
   subsequent event types.

If you don't see the request: check the browser console for `[Vendo]` warnings
and confirm both env vars are set.
