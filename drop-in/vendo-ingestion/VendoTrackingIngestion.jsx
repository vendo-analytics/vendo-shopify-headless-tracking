/**
 * Vendo Ingestion tracker (recommended).
 *
 * Forwards Hydrogen analytics events to Vendo's ingestion API. The Vendo
 * ingest service then routes events server-side to whichever destinations
 * the customer has configured (Mixpanel, OneSignal, Segment, BigQuery, etc.).
 *
 * Requires:
 *   - PUBLIC_VENDO_INGEST_HOST — your ingest endpoint, e.g. https://track.your-domain.com
 *   - PUBLIC_VENDO_WRITE_KEY   — write key from Vendo onboarding
 *
 * The Vendo SDK is loaded asynchronously from `${PUBLIC_VENDO_INGEST_HOST}/v1/sdk.js`.
 * Make sure your Content-Security-Policy allows that host for both
 * `script-src` and `connect-src` (handled in app/entry.server.jsx).
 */

import {useAnalytics} from '@shopify/hydrogen';
import {useEffect} from 'react';

let snippetInjected = false;

export function VendoTracking({config}) {
  const {subscribe, register} = useAnalytics();
  const {ready} = register('Vendo (Ingestion)');

  useEffect(() => {
    const writeKey = config?.vendoWriteKey;
    const host = config?.vendoIngestHost;

    if (!writeKey || !host) {
      console.warn(
        '[Vendo] PUBLIC_VENDO_WRITE_KEY or PUBLIC_VENDO_INGEST_HOST not set. Vendo tracker disabled.',
      );
      ready();
      return;
    }

    if (!snippetInjected && typeof window !== 'undefined' && !window.vendo?._loaded) {
      injectVendoSnippet(writeKey, host);
      snippetInjected = true;
    }

    const shopifyVisitorId = readCookie('_shopify_y') || undefined;
    const deviceId = readCookie('device_id') || undefined;

    // Identity bridge: tie this visitor's Vendo anonymousId to their Shopify
    // visitor ID, so events from the storefront and checkout stitch together.
    if (shopifyVisitorId && typeof window !== 'undefined' && window.vendo) {
      window.vendo.identify(null, {
        shopify_visitor_id: shopifyVisitorId,
        device_id: deviceId,
      });
    }

    const baseProps = {
      shopify_visitor_id: shopifyVisitorId,
      device_id: deviceId,
    };

    subscribe('page_viewed', (data) => {
      window.vendo?.page(undefined, {
        ...baseProps,
        url: data?.url,
      });
    });

    subscribe('product_viewed', (data) => {
      const product = data?.products?.[0];
      window.vendo?.track('Product Viewed', {
        ...baseProps,
        product_id: product?.id,
        product_title: product?.title,
        product_vendor: product?.vendor,
        product_type: product?.productType,
        price: product?.price,
        currency: product?.priceRange?.minVariantPrice?.currencyCode,
        url: data?.url,
      });
    });

    subscribe('collection_viewed', (data) => {
      const collection = data?.collection;
      window.vendo?.track('Collection Viewed', {
        ...baseProps,
        collection_id: collection?.id,
        collection_handle: collection?.handle,
        collection_title: collection?.title,
        url: data?.url,
      });
    });

    subscribe('cart_viewed', (data) => {
      window.vendo?.track('Cart Viewed', {
        ...baseProps,
        cart_id: data?.cart?.id,
        total_quantity: data?.cart?.totalQuantity,
        currency: data?.cart?.cost?.totalAmount?.currencyCode,
        subtotal: data?.cart?.cost?.subtotalAmount?.amount,
      });
    });

    subscribe('cart_updated', (data) => {
      window.vendo?.track('Cart Updated', {
        ...baseProps,
        cart_id: data?.cart?.id,
        total_quantity: data?.cart?.totalQuantity,
        currency: data?.cart?.cost?.totalAmount?.currencyCode,
        subtotal: data?.cart?.cost?.subtotalAmount?.amount,
      });
    });

    ready();
    // `subscribe`, `register`, `ready` from useAnalytics() are stable
    // references; re-subscribing on every render would duplicate listeners.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config?.vendoWriteKey, config?.vendoIngestHost]);

  return null;
}

function injectVendoSnippet(writeKey, host) {
  const v = (window.vendo = window.vendo || []);
  if (v._loaded) return;
  v._loaded = false;
  v.methods = [
    'track',
    'identify',
    'page',
    'group',
    'alias',
    'reset',
    'optOut',
    'optIn',
    'flush',
  ];
  v.factory = function (m) {
    return function () {
      v.push([m].concat(Array.prototype.slice.call(arguments, 0)));
      return v;
    };
  };
  v.methods.forEach((m) => {
    v[m] = v.factory(m);
  });
  v.load = function (k, o) {
    v._writeKey = k;
    v._options = o || {};
    const s = document.createElement('script');
    s.async = true;
    s.src = (o?.host || '') + '/v1/sdk.js';
    const f = document.getElementsByTagName('script')[0];
    f.parentNode.insertBefore(s, f);
  };
  v.SNIPPET_VERSION = '1.0.0';
  v.load(writeKey, {host});
}

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(
    new RegExp('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)'),
  );
  return match ? decodeURIComponent(match[2]) : '';
}
