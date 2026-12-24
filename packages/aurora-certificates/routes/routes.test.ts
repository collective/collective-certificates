import { describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({
  getCertificateVocabularies: vi.fn(),
  validateCertificateBlueprint: vi.fn(),
  getCertificatesCsv: vi.fn(),
  createCertificates: vi.fn(),
  getCertificateVerification: vi.fn(),
  config: {
    apiPath: 'http://backend/api',
    token: undefined as string | undefined,
  },
}));

// The Plone client of the request, as Aurora's root middleware sets it.
vi.mock('@plone/aurora/app/middleware.server', () => ({
  ploneClientContext: Symbol('client'),
}));

import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { loader as vocabularies } from './vocabularies';
import { action as blueprint } from './blueprint';
import { action as csvAction, loader as csvLoader } from './csv';
import { loader as font } from './font';
import { loader as file } from './file';
import { loader as preview } from './preview';
import { loader as verify } from './verify';
import { splatPath } from './proxy';

const context = {
  get: (key: unknown) => (key === ploneClientContext ? client : undefined),
} as never;
const args = (
  params: Record<string, string | undefined> = {},
  body?: unknown,
  url = 'http://site/x',
) =>
  ({
    params,
    context,
    request: new Request(
      url,
      body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) },
    ),
  }) as never;

const httpError = (status: number, data: unknown = null) =>
  Object.assign(new Error('failed'), { status, data });

describe('splatPath', () => {
  it('gives the content path of a resource route, and the root for none', () => {
    expect(splatPath('news/template/')).toBe('/news/template');
    expect(splatPath(undefined)).toBe('');
  });
});

describe('/@certificate-vocabularies', () => {
  it('answers with the vocabularies of the designer', async () => {
    client.getCertificateVocabularies.mockResolvedValueOnce({
      data: { fonts: [], fields: [], fieldKinds: {}, errorCorrections: [] },
    });
    const response = await vocabularies(args());
    expect(await response.json()).toEqual({
      fonts: [],
      fields: [],
      fieldKinds: {},
      errorCorrections: [],
    });
  });

  it('keeps the status of a failed request', async () => {
    client.getCertificateVocabularies.mockRejectedValueOnce(httpError(403));
    expect((await vocabularies(args())).status).toBe(403);
    client.getCertificateVocabularies.mockRejectedValueOnce(
      new Error('network'),
    );
    expect((await vocabularies(args())).status).toBe(502);
  });
});

describe('/@certificate-blueprint', () => {
  it('asks the template of the path to check the blueprint', async () => {
    client.validateCertificateBlueprint.mockResolvedValueOnce({
      data: { valid: true, errors: [] },
    });
    const response = await blueprint(
      args({ '*': 'news/template' }, { blueprint: { version: 1 } }),
    );
    expect(await response.json()).toEqual({ valid: true, errors: [] });
    expect(client.validateCertificateBlueprint).toHaveBeenCalledWith({
      path: '/news/template',
      blueprint: { version: 1 },
    });
  });

  it('answers the server refusal with its status and body', async () => {
    client.validateCertificateBlueprint.mockRejectedValueOnce(
      httpError(400, { message: 'Bad' }),
    );
    const response = await blueprint(
      args({ '*': 'news/template' }, { blueprint: {} }),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: 'Bad' });
  });
});

describe('/@certificate-csv', () => {
  it('answers the CSV template of the path', async () => {
    client.getCertificatesCsv.mockResolvedValueOnce({
      data: { filename: 't.csv', csv: 'a\n' },
    });
    const response = await csvLoader(args({ '*': 'news/template' }));
    expect(await response.json()).toEqual({ filename: 't.csv', csv: 'a\n' });
    expect(client.getCertificatesCsv).toHaveBeenCalledWith({
      path: '/news/template',
    });
  });

  it('creates the certificates of the CSV file, and forwards the rejection of the file', async () => {
    client.createCertificates.mockResolvedValueOnce({
      data: { items: [], items_total: 0 },
    });
    expect(
      await (
        await csvAction(args({ '*': 'news/template' }, { csv: 'a\n' }))
      ).json(),
    ).toEqual({
      items: [],
      items_total: 0,
    });
    expect(client.createCertificates).toHaveBeenLastCalledWith({
      path: '/news/template',
      csv: 'a\n',
    });

    client.createCertificates.mockRejectedValueOnce(
      httpError(400, { error: { errors: [{ row: 2, message: 'No' }] } }),
    );
    const rejected = await csvAction(
      args({ '*': 'news/template' }, { csv: 'x' }),
    );
    expect(rejected.status).toBe(400);
    expect(await rejected.json()).toEqual({
      error: { errors: [{ row: 2, message: 'No' }] },
    });
  });
});

describe('the files of the add-on', () => {
  it('serves a font only by its token', async () => {
    client.config.token = undefined;
    const fetchMock = vi.fn(
      async (..._args: unknown[]) =>
        new Response('font', { headers: { 'content-type': 'font/woff2' } }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const response = await font(args({ '*': 'inter-bold' }));
    expect(response.headers.get('content-type')).toBe('font/woff2');
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://backend/api/++api++/@@certificate-font/inter-bold',
    );
    expect((await font(args({ '*': '../secret' }))).status).toBe(404);
    vi.unstubAllGlobals();
  });

  it('sends the credentials of the request to the backend, and only for a certificate uid', async () => {
    client.config.token = 'token';
    const fetchMock = vi.fn(
      async (..._args: unknown[]) => new Response('file'),
    );
    vi.stubGlobal('fetch', fetchMock);
    await file(args({ '*': '257e08fdcd07ff6fa3d1bc14f6aec321' }));
    const init = (
      fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    )[1];
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer token');
    expect((await file(args({ '*': 'not-a-uid' }))).status).toBe(404);
    client.config.token = undefined;
    vi.unstubAllGlobals();
  });

  it('passes the status of a failed preview on, without its body', async () => {
    const fetchMock = vi.fn(
      async (..._args: unknown[]) => new Response('oops', { status: 500 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const response = await preview(
      args({ '*': 'news/template' }, undefined, 'http://site/x?format=png'),
    );
    expect(response.status).toBe(500);
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://backend/api/++api++/news/template/@preview?format=png',
    );
    vi.unstubAllGlobals();
  });
});

describe('/verify/:uid', () => {
  it('loads the verification of a certificate', async () => {
    client.getCertificateVerification.mockResolvedValueOnce({
      data: { uid: 'x', title: 'T' },
    });
    const data = await verify(
      args({ uid: '257e08fdcd07ff6fa3d1bc14f6aec321' }),
    );
    expect(data).toEqual({ verification: { uid: 'x', title: 'T' } });
  });

  it('has no verification for an unknown or malformed uid', async () => {
    client.getCertificateVerification.mockClear();
    client.getCertificateVerification.mockRejectedValueOnce(httpError(404));
    expect(
      await verify(args({ uid: '257e08fdcd07ff6fa3d1bc14f6aec321' })),
    ).toEqual({ verification: null });
    expect(await verify(args({ uid: 'nope' }))).toEqual({ verification: null });
    expect(client.getCertificateVerification).toHaveBeenCalledTimes(1);
  });
});
