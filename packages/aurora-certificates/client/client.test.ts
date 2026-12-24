import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCertificateVocabularies } from './index';

const apiRequest = vi.hoisted(() => vi.fn());

vi.mock('@plone/client', () => ({ apiRequest }));

afterEach(() => {
  apiRequest.mockReset();
});

describe('getCertificateVocabularies', () => {
  it('reads the four vocabularies, and gives their terms in one answer', async () => {
    apiRequest
      .mockResolvedValueOnce({
        data: { items: [{ token: 'inter', title: 'Inter', '@id': 'x' }] },
      })
      .mockResolvedValueOnce({
        data: { items: [{ token: 'full_name', title: 'Full name' }] },
      })
      .mockResolvedValueOnce({
        data: { items: [{ token: 'full_name', title: 'text' }] },
      })
      .mockResolvedValueOnce({
        data: { items: [{ token: 'L', title: 'Low' }] },
      });
    const client = { config: { apiPath: 'http://backend' } };
    const answer = await getCertificateVocabularies.call(client as never);
    expect(answer.data).toEqual({
      fonts: [{ token: 'inter', title: 'Inter' }],
      fields: [{ token: 'full_name', title: 'Full name' }],
      fieldKinds: { full_name: 'text' },
      errorCorrections: [{ token: 'L', title: 'Low' }],
    });
    expect(apiRequest.mock.calls.map(([, path]) => path)).toEqual([
      '/@vocabularies/collective.certificates.Fonts',
      '/@vocabularies/collective.certificates.Fields',
      '/@vocabularies/collective.certificates.FieldKinds',
      '/@vocabularies/collective.certificates.QrErrorCorrection',
    ]);
    expect(apiRequest.mock.calls[0][2]).toEqual({
      config: client.config,
      params: { b_size: -1 },
    });
  });
});
