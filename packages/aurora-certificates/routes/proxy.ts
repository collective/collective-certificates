import type { RouterContextProvider } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';

/** The response headers worth passing on to the browser. */
const PASSED_HEADERS = [
  'cache-control',
  'content-disposition',
  'content-type',
  'etag',
  'expires',
  'last-modified',
];

/**
 * Streams a file that the backend serves, such as a font, a certificate's
 * file or the preview of a template, with the credentials of the request.
 * The browser gets it from the frontend's origin, as the rest of the app.
 *
 * @param context The request's context, with the Plone client.
 * @param backendPath The path below the REST API, such as `/@@certificate-font/x`.
 * @param request The browser's request, for its abort signal.
 * @returns The file, or the status of the failed request with no body.
 */
export async function proxyBackend(
  context: Readonly<RouterContextProvider>,
  backendPath: string,
  request: Request,
): Promise<Response> {
  const cli = context.get(ploneClientContext);
  const headers = new Headers();
  if (cli.config.token) {
    headers.set('Authorization', `Bearer ${cli.config.token}`);
  }
  // The add-on's services answer under the `++api++` traversal, which the
  // Plone client adds to every request it makes: the proxy does the same.
  const apiBase = `${cli.config.apiPath}${cli.config.apiSuffix ?? '/++api++'}`;
  const upstream = await fetch(`${apiBase}${backendPath}`, {
    headers,
    signal: request.signal,
  });
  if (!upstream.ok) {
    // The backend's error page is no use to the browser.
    await upstream.body?.cancel();
    return new Response(null, { status: upstream.status });
  }
  const passed = new Headers();
  for (const name of PASSED_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) passed.set(name, value);
  }
  return new Response(upstream.body, {
    status: upstream.status,
    headers: passed,
  });
}

/** The path of a resource route's splat, as the content path it names. */
export const splatPath = (splat: string | undefined) => {
  const path = (splat ?? '').replace(/^\/+|\/+$/g, '');
  return path ? `/${path}` : '';
};
