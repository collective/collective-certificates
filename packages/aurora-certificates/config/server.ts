/**
 * The server-only configuration of the certificates: the endpoints of the
 * add-on on the Plone client of each request, for the routes in
 * `config/routes.ts`.
 */
import type { ConfigType } from '@plone/registry';
import { clientEndpoints } from '../client';

export default function install(config: ConfigType) {
  config.registerUtility({
    name: '@plone-collective/aurora-certificates',
    type: 'clientEndpoints',
    method: () => clientEndpoints,
  });

  return config;
}
