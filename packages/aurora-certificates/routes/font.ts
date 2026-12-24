import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { proxyBackend } from './proxy';

/** `/@certificate-font/<token>`: a font of the designer, from `@@certificate-font`. */
export async function loader({
  params,
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const token = (params['*'] ?? '').replace(/\/+$/, '');
  if (!/^[\w.-]+$/.test(token)) {
    return new Response('Not Found', { status: 404 });
  }
  return proxyBackend(context, `/@@certificate-font/${token}`, request);
}
