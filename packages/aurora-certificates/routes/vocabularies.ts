import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';

/**
 * `GET /@certificate-vocabularies`: the fonts, fields, field kinds and QR
 * levels of the designer, from the site's vocabularies.
 */
export async function loader({
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.getCertificateVocabularies();
    return Response.json(data);
  } catch (error) {
    const status = Number((error as { status?: unknown } | null)?.status);
    return Response.json(null, {
      status: status >= 400 && status < 600 ? status : 502,
    });
  }
}
