import type { ConfigType } from '@plone/registry';
import type { ReactRouterRouteEntry } from '@plone/types';

/** The layout of `@plone/publicui`: it renders the document, with its `<html lang>`. */
export const PUBLICUI_LAYOUT_FILE = '@plone/publicui/routes/index.tsx';

/**
 * Add a route under the layout a file renders.
 *
 * The route goes last, since React Router ranks routes by how specific their
 * paths are, not by order.
 *
 * @param routes The registry's routes.
 * @param layoutFile The file the layout renders.
 * @param route The route to add.
 * @returns Whether the layout was found.
 */
export function addRouteUnder(
  routes: ReactRouterRouteEntry[],
  layoutFile: string,
  route: ReactRouterRouteEntry,
): boolean {
  for (const entry of routes) {
    if (entry.type === 'layout' && entry.file === layoutFile) {
      entry.children.push(route);
      return true;
    }
    if ('children' in entry && entry.children) {
      if (addRouteUnder(entry.children, layoutFile, route)) return true;
    }
  }
  return false;
}

/**
 * The resource routes the certificates call from the browser, and the
 * verification page. The resources take a single `@`, so Aurora doesn't
 * load the content for them; the page is a route of its own, at the path
 * the QR code of a certificate points to.
 *
 * The verification page is a public page with its own document: it goes
 * under `@plone/publicui`'s layout, which renders the `<html lang>` element.
 * A route at the top of the tree has no document around it.
 */
export default function install(config: ConfigType) {
  config.registerRoute({
    type: 'route',
    path: '@certificate-vocabularies',
    file: '@plone-collective/aurora-certificates/routes/vocabularies.ts',
    options: { id: 'certificate-vocabularies' },
  });
  config.registerRoute({
    type: 'prefix',
    path: '@certificate-blueprint',
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-certificates/routes/blueprint.ts',
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: '@certificate-csv',
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-certificates/routes/csv.ts',
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: '@certificate-font',
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-certificates/routes/font.ts',
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: '@certificate-file',
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-certificates/routes/file.ts',
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: '@certificate-preview',
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-certificates/routes/preview.ts',
      },
    ],
  });
  const verify: ReactRouterRouteEntry = {
    type: 'route',
    path: 'verify/:uid',
    file: '@plone-collective/aurora-certificates/routes/verify.tsx',
    options: { id: 'certificate-verify' },
  };
  // Without publicui the page is at the top of the tree, with no document.
  if (!addRouteUnder(config.routes ?? [], PUBLICUI_LAYOUT_FILE, verify)) {
    console.warn(
      `@plone-collective/aurora-certificates: no route renders ${PUBLICUI_LAYOUT_FILE}, so /verify/:uid is registered without the public layout.`,
    );
    config.registerRoute(verify);
  }

  return config;
}
