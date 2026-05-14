import {ServerRouter} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {createContentSecurityPolicy} from '@shopify/hydrogen';

/**
 * @param {Request} request
 * @param {number} responseStatusCode
 * @param {Headers} responseHeaders
 * @param {EntryContext} reactRouterContext
 * @param {AppLoadContext} context
 */
export default async function handleRequest(
  request,
  responseStatusCode,
  responseHeaders,
  reactRouterContext,
  context,
) {
  // CSP origins for the Vendo tracker variants. The active set depends on
  // which tracker is imported in app/root.jsx; we list both so the customer
  // can switch without editing CSP. Trim either group for stricter CSP.
  const vendoIngestHost = context.env.PUBLIC_VENDO_INGEST_HOST;
  const connectSrc = [
    // Vendo Ingestion (recommended) — your self-hosted ingest endpoint
    vendoIngestHost,
    // Mixpanel Direct — required if using VendoTrackingMixpanel
    'https://api-js.mixpanel.com',
    'https://api.mixpanel.com',
  ].filter(Boolean);
  const scriptSrc = [
    // Vendo Ingestion serves the SDK at <host>/v1/sdk.js
    vendoIngestHost,
  ].filter(Boolean);

  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },
    connectSrc,
    scriptSrc,
  });

  const body = await renderToReadableStream(
    <NonceProvider>
      <ServerRouter
        context={reactRouterContext}
        url={request.url}
        nonce={nonce}
      />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  responseHeaders.set('Content-Security-Policy', header);

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}

/** @typedef {import('@shopify/remix-oxygen').AppLoadContext} AppLoadContext */
/** @typedef {import('react-router').EntryContext} EntryContext */
