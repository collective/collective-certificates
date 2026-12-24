import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  BLUEPRINT_ROUTE,
  certificateFileUrl,
  contextOf,
  createCertificates,
  fetchTemplateImages,
  fetchVocabularies,
  fontUrl,
  previewUrl,
  validateBlueprint,
} from './backend';
import { STORY_BLUEPRINT } from '../.storybook/fixtures';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('contextOf', () => {
  it('drops the trailing slashes, and the root is the empty path', () => {
    expect(contextOf('/news/template/')).toBe('/news/template');
    expect(contextOf('/')).toBe('');
    expect(contextOf('')).toBe('');
  });
});

describe('ApiError', () => {
  it('lists the problems a rejected CSV file carries', () => {
    const error = new ApiError(400, {
      error: { errors: [{ row: 2, message: 'Bad.' }] },
    });
    expect(error.status).toBe(400);
    expect(error.issues).toEqual([{ row: 2, message: 'Bad.' }]);
    expect(new ApiError(500, null).issues).toEqual([]);
  });
});

describe('the requests of the browser', () => {
  it('asks a template to check a blueprint, by its path', async () => {
    const fetchMock = vi.fn(async (..._args: unknown[]) =>
      json({ valid: true, errors: [] }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      validateBlueprint('/news/template', STORY_BLUEPRINT),
    ).resolves.toEqual({ valid: true, errors: [] });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe(`${BLUEPRINT_ROUTE}/news/template`);
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({
      blueprint: STORY_BLUEPRINT,
    });
  });

  it('rejects with the status and the body of a failed request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (..._args: unknown[]) =>
        json({ error: { errors: [{ row: 3, message: 'No.' }] } }, 400),
      ),
    );
    const error = await createCertificates('/news/template', 'x').catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).issues).toEqual([{ row: 3, message: 'No.' }]);
  });

  it('reads the vocabularies', async () => {
    const vocabularies = {
      fonts: [],
      fields: [],
      fieldKinds: {},
      errorCorrections: [],
    };
    const fetchMock = vi.fn(async (..._args: unknown[]) => json(vocabularies));
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchVocabularies()).resolves.toEqual(vocabularies);
    expect(fetchMock.mock.calls[0][0]).toBe('/@certificate-vocabularies');
  });

  it('asks for the images inside a template, as the CMS UI searches', async () => {
    const fetchMock = vi.fn(async (..._args: unknown[]) =>
      json({ items: [{ '@id': '/news/template/a', id: 'a' }] }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchTemplateImages('/news/template')).resolves.toEqual([
      { '@id': '/news/template/a', id: 'a' },
    ]);
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain('portal_type=Image');
    expect(url).toContain('path.query=%2Fnews%2Ftemplate');
    expect(url).toContain('path.depth=1');
  });
});

describe('the URLs of the add-on', () => {
  it('names the font, the file and the preview of a template', () => {
    expect(fontUrl('eb-garamond-bold')).toBe(
      '/@certificate-font/eb-garamond-bold',
    );
    expect(certificateFileUrl('abc')).toBe('/@certificate-file/abc');
    expect(previewUrl('/news/template', 'v 2')).toBe(
      '/@certificate-preview/news/template?format=png&v=v%202',
    );
    expect(previewUrl('/')).toBe('/@certificate-preview?format=png');
  });
});
