import {
  RouterContextProvider,
  useLoaderData,
  type LoaderFunctionArgs,
} from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import VerifyCertificate from '../components/VerifyCertificate/VerifyCertificate';

/**
 * `/verify/<uid>`: the page the QR code of a certificate opens. The details
 * come from the site's public `@certificate-verification`; an unknown
 * certificate answers 404, which the page shows as not found.
 */
export async function loader({
  params,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const uid = params.uid ?? '';
  if (!/^[0-9a-f]{32}$/.test(uid)) return { verification: null };
  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.getCertificateVerification({ uid });
    return { verification: data };
  } catch {
    return { verification: null };
  }
}

export default function VerifyRoute() {
  const { verification } = useLoaderData<typeof loader>();
  return <VerifyCertificate verification={verification} />;
}
