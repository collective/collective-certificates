import type { ConfigType } from '@plone/registry';

/**
 * The resource routes the certificates call from the browser, and the
 * verification page. The resources take a single `@`, so Aurora doesn't
 * load the content for them; the page is a route of its own, at the path
 * the QR code of a certificate points to.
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
  config.registerRoute({
    type: 'route',
    path: 'verify/:uid',
    file: '@plone-collective/aurora-certificates/routes/verify.tsx',
    options: { id: 'certificate-verify' },
  });

  return config;
}
