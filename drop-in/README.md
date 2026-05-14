# Drop-in — add Vendo tracking to an existing Hydrogen project

This folder contains the minimum files and code changes needed to add Vendo
tracking to a Hydrogen project you already have. If you're starting from
scratch, clone the full repo and skip this folder — the top-level project is
already wired up.

## Choose a variant

| Variant | Folder | Use when |
|---|---|---|
| **Vendo Ingestion** (recommended) | `vendo-ingestion/` | You want Vendo to route events server-side to your destinations (Mixpanel, OneSignal, Segment, BigQuery, etc.). One integration, destination-agnostic. |
| **Mixpanel Direct** | `mixpanel/` | You only need Mixpanel and don't want to depend on Vendo's ingest infrastructure. Client-side, no server hop. |

If you're unsure, start with Vendo Ingestion.

## Install steps (both variants)

1. **Copy the tracker component** from the variant folder into
   `app/components/` of your Hydrogen project.
2. **Apply the `root.jsx` patch** from the variant's `snippets/root.jsx.diff`
   — adds the import, loader env passthrough, and the `<VendoTracking>`
   render inside `<Analytics.Provider>`.
3. **Apply the `entry.server.jsx` patch** from the variant's
   `snippets/entry.server.jsx.diff` — adds the CSP origins required by the
   chosen tracker.
4. **Add the env vars** to your project's `.env` (or your secret manager).
   See `vendo-ingestion/README.md` or `mixpanel/README.md` for the exact
   variables.
5. **Install the npm dependencies** (only Mixpanel Direct needs one —
   `mixpanel-browser`). Vendo Ingestion has no npm dependency; the SDK
   loads at runtime from your ingest host.
6. **Verify** by loading any page and watching the browser network tab for
   POSTs to your ingest endpoint (Ingestion) or `api-js.mixpanel.com`
   (Mixpanel).

For full guidance, see [Headless Shopify Tracking](https://docs.vendodata.com/sources/shopify/headless)
in the Vendo docs.
