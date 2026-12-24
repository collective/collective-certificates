import { RouterContextProvider, type ActionFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';
import { splatPath } from './proxy';

/**
 * `POST /@certificate-blueprint/<template path>`: asks the template whether
 * a blueprint is valid for it, with the server's rules (`@validate-blueprint`).
 */
export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  const body = (await request.json()) as { blueprint: Blueprint };
  try {
    const { data } = await cli.validateCertificateBlueprint({
      path: splatPath(params['*']),
      blueprint: body.blueprint,
    });
    return Response.json(data);
  } catch (error) {
    const { status, data } = error as { status?: number; data?: unknown };
    return Response.json(data ?? null, {
      status: status && status >= 400 && status < 600 ? status : 502,
    });
  }
}
