/**
 * Mixpanel Direct tracker (legacy).
 *
 * Forwards Hydrogen analytics events directly to Mixpanel from the browser
 * using the `mixpanel-browser` SDK. Events do NOT pass through Vendo's
 * ingestion API, which means downstream destination routing must be set up
 * separately in Mixpanel itself.
 *
 * Use this variant only if the customer is committed to Mixpanel as their
 * sole destination. Otherwise prefer VendoTrackingIngestion.jsx.
 *
 * Requires:
 *   - PUBLIC_MIXPANEL_TOKEN — Mixpanel project token
 *
 * Optional:
 *   - PUBLIC_MIXPANEL_DEBUG=true to enable Mixpanel's verbose logging
 *
 * CSP must allow `connect-src https://api-js.mixpanel.com https://api.mixpanel.com`
 * (handled in app/entry.server.jsx).
 */

import {useAnalytics} from '@shopify/hydrogen';
import {useEffect} from 'react';
import mixpanel from 'mixpanel-browser';

let mixpanelInitialized = false;

export function VendoTracking({config}) {
  const {subscribe, register} = useAnalytics();
  const {ready} = register('Vendo (Mixpanel direct)');

  useEffect(() => {
    const token = config?.mixpanelToken;

    if (!token) {
      console.warn(
        '[Vendo] PUBLIC_MIXPANEL_TOKEN not set. Mixpanel tracker disabled.',
      );
      ready();
      return;
    }

    if (!mixpanelInitialized) {
      mixpanel.init(token, {debug: !!config?.mixpanelDebug});
      mixpanelInitialized = true;
    }

    // Identity bridge: use Shopify's _shopify_y cookie as Mixpanel distinct_id
    // so storefront events and checkout-side server events (sent via your
    // Mixpanel destination on order webhooks) stitch to the same profile.
    const distinctId = readCookie('_shopify_y') || undefined;
    const deviceId = readCookie('device_id') || undefined;

    const baseProps = {
      distinct_id: distinctId,
      $device_id: deviceId,
    };

    subscribe('page_viewed', (data) => {
      mixpanel.track('Page Viewed', {
        ...baseProps,
        $current_url: data?.url,
      });
    });

    subscribe('product_viewed', (data) => {
      const product = data?.products?.[0];
      mixpanel.track('Product Viewed', {
        ...baseProps,
        product_id: product?.id,
        product_title: product?.title,
        product_vendor: product?.vendor,
        product_type: product?.productType,
        price: product?.price,
        currency: product?.priceRange?.minVariantPrice?.currencyCode,
        $current_url: data?.url,
      });
    });

    subscribe('collection_viewed', (data) => {
      const collection = data?.collection;
      mixpanel.track('Collection Viewed', {
        ...baseProps,
        collection_id: collection?.id,
        collection_handle: collection?.handle,
        collection_title: collection?.title,
        $current_url: data?.url,
      });
    });

    subscribe('cart_viewed', (data) => {
      mixpanel.track('Cart Viewed', {
        ...baseProps,
        cart_id: data?.cart?.id,
        total_quantity: data?.cart?.totalQuantity,
        currency: data?.cart?.cost?.totalAmount?.currencyCode,
        subtotal: data?.cart?.cost?.subtotalAmount?.amount,
      });
    });

    subscribe('cart_updated', (data) => {
      mixpanel.track('Cart Updated', {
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
  }, [config?.mixpanelToken, config?.mixpanelDebug]);

  return null;
}

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(
    new RegExp('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)'),
  );
  return match ? decodeURIComponent(match[2]) : '';
}
