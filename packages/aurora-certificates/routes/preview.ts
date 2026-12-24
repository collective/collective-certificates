import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { proxyBackend, splatPath } from './proxy';

/**
 * `/@certificate-preview/<template path>?format=png`: the server's rendering
 * of a template as saved, from the template's `@preview`. The `v` parameter
 * only makes the browser fetch a new save again.
 */
export async function loader({
  params,
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const format = new URL(request.url).searchParams.get('format') ?? 'png';
  if (!/^[a-z]+$/.test(format)) {
    return new Response('Not Found', { status: 404 });
  }
  return proxyBackend(
    context,
    `${splatPath(params['*'])}/@preview?format=${format}`,
    request,
  );
}
