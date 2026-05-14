# Onboarding email — Headless Shopify (Hydrogen) tracking

Internal template for kicking off a headless tracking integration with a
customer. Copy into Gmail, edit the bracketed bits, send.

---

**Subject:** Vendo + your Hydrogen storefront — setup guide and next steps

Hi [Name],

Thanks for going with Vendo. Since your storefront is built on Shopify
Hydrogen, the regular Vendo Shopify app's web pixel doesn't apply — we
have a dedicated headless integration instead. I've put together a starter
repo and a step-by-step guide so your team can wire it up at whatever pace
works for you.

**Setup guide:** https://docs.vendodata.com/sources/shopify/headless
**Starter repo (private, request access):** https://github.com/vendo-analytics/vendo-shopify-headless-tracking

**Two install paths:**
1. *Clone the starter* — fastest if you want a working reference to compare
   against your own Hydrogen project.
2. *Drop-in into your existing project* — copy a single component file plus
   two small patches. Details in `drop-in/README.md`.

**A few things I'll need from you to finish provisioning:**
- Your destination preference. We have two tracker variants:
  - **Vendo Ingestion** (recommended) — events route through Vendo, and you
    can pick any destination (Mixpanel, OneSignal, Segment, BigQuery, etc.)
    from your Vendo workspace without re-deploying.
  - **Mixpanel Direct** — events go straight to Mixpanel from the browser.
    Pick this only if you're locked in on Mixpanel and want zero Vendo
    runtime dependency.
- Your Hydrogen repo URL (read-only access is enough — we'll comment on a
  PR if anything looks off after install).
- Your Shopify store domain and storefront ID.

**What we handle on our side:**
- Provisioning the ingest endpoint + write key (Vendo Ingestion variant)
- Destination setup in your Vendo workspace
- Identity stitching between storefront and Shopify checkout events
- A live review of your first events in our admin once you deploy

**Rough timeline:**
- Day 0–1: You install the tracker and deploy to staging.
- Day 1–2: We verify events are landing and stitching correctly.
- Day 2–3: Connect downstream destinations and you're live.

**Verification checklist** (we'll walk through this on a call once you've
deployed to staging):
- [ ] Page view fires on every route
- [ ] Product view fires on PDP load
- [ ] Add-to-cart fires on the cart action
- [ ] `_shopify_y` cookie is being read into event payloads
- [ ] CSP allows the tracker host (we'll check this together)

Reply here with the answers to the three "things I'll need" above and I'll
get your ingest endpoint provisioned. Happy to jump on a call any time —
just send me a few windows that work.

Yalcin
yalcin@growthanalyticsmarketing.com
