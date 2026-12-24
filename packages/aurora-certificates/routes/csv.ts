import {
  RouterContextProvider,
  type LoaderFunctionArgs,
  type ActionFunctionArgs,
} from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { splatPath } from './proxy';

/**
 * The CSV of a template, for the certificates to fill in
 * (`GET /@certificate-csv/<template path>`), and the certificates it creates
 * from a CSV file (`POST`, with `{ csv }`). A rejected file answers with the
 * server's status and body, which list its problems.
 */
export async function loader({
  params,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.getCertificatesCsv({
      path: splatPath(params['*']),
    });
    return Response.json(data);
  } catch (error) {
    const { status, data } = error as { status?: number; data?: unknown };
    return Response.json(data ?? null, {
      status: status && status >= 400 && status < 600 ? status : 502,
    });
  }
}

export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  const { csv } = (await request.json()) as { csv: string };
  try {
    const { data } = await cli.createCertificates({
      path: splatPath(params['*']),
      csv,
    });
    return Response.json(data);
  } catch (error) {
    const { status, data } = error as { status?: number; data?: unknown };
    return Response.json(data ?? null, {
      status: status && status >= 400 && status < 600 ? status : 502,
    });
  }
}
