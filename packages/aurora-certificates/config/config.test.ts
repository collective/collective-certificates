import { describe, expect, it, vi } from 'vitest';
import type { ConfigType } from '@plone/registry';
import installSettings, { DEFAULT_DESIGNER } from './settings';
import installViews, { CONTENT_TYPE_VIEWS } from './views';
import installWidgets, { WIDGETS } from './widgets';
import installRoutes, { PUBLICUI_LAYOUT_FILE } from './routes';
import installServer from './server';
import install from '../index';

/** A registry the configuration functions can write to: the real one is sealed. */
function fakeConfig() {
  return {
    views: { contentTypesViews: {} as Record<string, unknown> },
    settings: {} as Record<string, unknown>,
    registerWidget: vi.fn(),
    registerRoute: vi.fn(),
    registerUtility: vi.fn(),
  };
}

describe('the configuration of the add-on', () => {
  it('registers the content views of the certificate types', () => {
    const config = fakeConfig();
    installViews(config as unknown as ConfigType);
    expect(config.views.contentTypesViews.Certificate).toBe(
      CONTENT_TYPE_VIEWS.Certificate,
    );
    expect(config.views.contentTypesViews.CertificateTemplate).toBe(
      CONTENT_TYPE_VIEWS.CertificateTemplate,
    );
  });

  it('registers the widgets of the template fields', () => {
    const config = fakeConfig();
    installWidgets(config as unknown as ConfigType);
    expect(config.registerWidget).toHaveBeenCalledWith({
      key: 'widget',
      definition: WIDGETS,
    });
    expect(Object.keys(WIDGETS).sort()).toEqual([
      'certificate_blueprint',
      'certificate_sample_data',
    ]);
  });

  it('fills in the designer settings the project did not set', () => {
    const config = fakeConfig();
    config.settings.certificates = { designer: { nudgeStep: 5 } };
    installSettings(config as unknown as ConfigType);
    expect(config.settings.certificates).toEqual({
      designer: { ...DEFAULT_DESIGNER, nudgeStep: 5 },
    });
  });

  it('registers the resource routes and the verification page', () => {
    const config = fakeConfig();
    installRoutes(config as unknown as ConfigType);
    const paths = config.registerRoute.mock.calls.map(([route]) => route.path);
    expect(paths).toEqual([
      '@certificate-vocabularies',
      '@certificate-blueprint',
      '@certificate-csv',
      '@certificate-font',
      '@certificate-file',
      '@certificate-preview',
      'verify/:uid',
    ]);
  });

  it('places the verification page under the public layout, which renders the document', () => {
    const config = {
      ...fakeConfig(),
      routes: [{ type: 'layout', file: PUBLICUI_LAYOUT_FILE, children: [] }],
    };
    installRoutes(config as unknown as ConfigType);
    expect(
      config.registerRoute.mock.calls.map(([route]) => route.path),
    ).not.toContain('verify/:uid');
    const layout = config.routes[0] as {
      children: { path: string; file: string }[];
    };
    expect(layout.children).toEqual([
      expect.objectContaining({
        path: 'verify/:uid',
        file: '@plone-collective/aurora-certificates/routes/verify.tsx',
      }),
    ]);
  });

  it('registers the verification page at the top when there is no public layout', () => {
    const config = fakeConfig();
    installRoutes(config as unknown as ConfigType);
    const verify = config.registerRoute.mock.calls.find(
      ([route]) => route.path === 'verify/:uid',
    )?.[0];
    expect(verify).toMatchObject({
      type: 'route',
      file: '@plone-collective/aurora-certificates/routes/verify.tsx',
    });
  });

  it('offers the client endpoints to the server', () => {
    const config = fakeConfig();
    installServer(config as unknown as ConfigType);
    expect(config.registerUtility).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'clientEndpoints',
        name: '@plone-collective/aurora-certificates',
      }),
    );
  });

  it('installs everything from the index', () => {
    const config = fakeConfig();
    install(config as unknown as ConfigType);
    expect(config.views.contentTypesViews.Certificate).toBe(
      CONTENT_TYPE_VIEWS.Certificate,
    );
    expect(config.registerWidget).toHaveBeenCalled();
    expect(config.registerRoute).toHaveBeenCalledTimes(7);
    expect(config.settings.certificates).toBeDefined();
  });
});
