# Vendo Shopify Headless Tracking

A Hydrogen starter wired with Vendo analytics tracking, plus drop-in files
for adding the same tracking to an existing Hydrogen project.

Headless Shopify stores skip the regular Vendo Shopify app's web pixel, so we
hook into Hydrogen's own `useAnalytics` event bus and forward events from
there. Two tracker variants are included:

| Variant | When to use | Where it sends events |
|---|---|---|
| **Vendo Ingestion** (recommended) | You want one integration that routes to multiple destinations via Vendo | `POST <your-vendo-ingest-host>/collect` |
| **Mixpanel Direct** | Mixpanel is your only destination and you don't want to depend on Vendo's ingest infrastructure | `POST https://api-js.mixpanel.com/...` |

The full Hydrogen starter in this repo defaults to **Vendo Ingestion**.
Swap to **Mixpanel Direct** by editing one import line in
[`app/root.jsx`](app/root.jsx).

## Quick start (clone this starter)

```bash
git clone git@github.com:vendo-analytics/vendo-shopify-headless-tracking.git
cd vendo-shopify-headless-tracking
npm install
cp .env.example .env
# Fill in PUBLIC_VENDO_INGEST_HOST + PUBLIC_VENDO_WRITE_KEY
# (or PUBLIC_MIXPANEL_TOKEN if using Mixpanel Direct)
# Then link to your Shopify store:
npx shopify hydrogen link
npm run dev
```

Open the dev server, browse a couple of pages and products, then watch
your network tab — events should fire on every page view, product view,
collection view, cart view, and cart update.

## Adding to an existing Hydrogen project

If you already have a Hydrogen storefront, don't clone this whole repo —
copy from [`drop-in/`](drop-in/) instead. Start with
[`drop-in/README.md`](drop-in/README.md), pick a variant, and apply the
files + patches it lists.

## Repository layout

```
.
├── README.md                              ← you are here
├── .env.example                           ← env template
├── app/
│   ├── components/
│   │   ├── VendoTrackingIngestion.jsx     ← Variant A (active by default)
│   │   ├── VendoTrackingMixpanel.jsx      ← Variant B
│   │   └── ...                            ← Hydrogen skeleton components
│   ├── root.jsx                           ← imports the active tracker
│   ├── entry.server.jsx                   ← CSP includes both tracker origins
│   └── ...
├── drop-in/                               ← copy these into an existing project
│   ├── README.md
│   ├── vendo-ingestion/
│   │   ├── README.md
│   │   ├── VendoTrackingIngestion.jsx
│   │   └── snippets/                      ← root.jsx + entry.server.jsx diffs
│   └── mixpanel/
│       ├── README.md
│       ├── VendoTrackingMixpanel.jsx
│       └── snippets/
└── onboarding-email.md                    ← internal template
```

## Events forwarded

Both variants subscribe to Hydrogen's standard analytics events:

- `page_viewed`
- `product_viewed`
- `collection_viewed`
- `cart_viewed`
- `cart_updated`

To extend this set (custom events, checkout-side events, etc.), add another
`subscribe(...)` call inside the tracker component you're using. The full
list of Hydrogen events is in
[Shopify's docs](https://shopify.dev/docs/storefronts/headless/hydrogen/analytics).

## Identity bridging

Both variants use Shopify's `_shopify_y` cookie to bridge browser identity
with checkout-side identity:

- **Vendo Ingestion** calls `vendo.identify(null, { shopify_visitor_id })`
  on first event, so the Vendo `anonymousId` is associated with the Shopify
  visitor.
- **Mixpanel Direct** uses `_shopify_y` as Mixpanel's `distinct_id` directly.

In both cases, server-side events from Shopify (order webhooks, etc.) that
include the same `_shopify_y` value will stitch to the same profile.

## Support

- **Docs:** [Headless Shopify Tracking](https://docs.vendodata.com/sources/shopify/headless)
- **Onboarding:** Your Vendo contact will provide the ingest host + write key
  (Variant A) or guide you through Mixpanel destination setup (Variant B).

---

## Hydrogen template reference

This starter is built on Shopify's Hydrogen Skeleton template. Hydrogen is
Shopify's stack for headless commerce, built on
[React Router 7](https://reactrouter.com/) and deployed to
[Oxygen](https://shopify.dev/docs/custom-storefronts/oxygen).

Requirements: Node.js 18+.

```bash
npm run build          # production build
npm run dev            # local dev server
npm run preview        # preview production build
npm run lint           # ESLint
npm run codegen        # regenerate GraphQL types from your store schema
```

For Customer Account API setup (`/account` section), follow step 1 and 2 of
the Shopify guide:
<https://shopify.dev/docs/custom-storefronts/building-with-the-customer-account-api/hydrogen#step-1-set-up-a-public-domain-for-local-development>

## Resources

- [Vendo Marketing Data Platform](https://vendodata.com)
- [Vendo Shopify Integration](https://vendodata.com/integrations/shopify)
- [Vendo Open Source Hub](https://vendodata.com/open-source)
