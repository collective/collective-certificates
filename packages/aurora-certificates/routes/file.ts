import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { proxyBackend } from './proxy';

/** `/@certificate-file/<uid>`: the file of an issued certificate, from `@@certificate-file`. */
export async function loader({
  params,
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const uid = (params['*'] ?? '').replace(/\/+$/, '');
  if (!/^[0-9a-f]{32}$/.test(uid)) {
    return new Response('Not Found', { status: 404 });
  }
  return proxyBackend(context, `/@@certificate-file/${uid}`, request);
}
