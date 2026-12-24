import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import useCertificateVocabularies, {
  resetVocabularies,
} from './useCertificateVocabularies';
import { STORY_VOCABULARIES } from '../.storybook/fixtures';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

afterEach(() => {
  vi.unstubAllGlobals();
  resetVocabularies();
});

describe('useCertificateVocabularies', () => {
  it('loads the vocabularies once for every component that asks', async () => {
    const fetchMock = vi.fn(async (..._args: unknown[]) =>
      json(STORY_VOCABULARIES),
    );
    vi.stubGlobal('fetch', fetchMock);
    const first = renderHook(() => useCertificateVocabularies());
    const second = renderHook(() => useCertificateVocabularies());
    await waitFor(() => expect(first.result.current.loaded).toBe(true));
    await waitFor(() => expect(second.result.current.loaded).toBe(true));
    expect(first.result.current.fields).toEqual(STORY_VOCABULARIES.fields);
    expect(first.result.current.fieldKinds.event_start_date).toBe('date');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps the error, and asks again the next time', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(null, 500))
      .mockResolvedValueOnce(json(STORY_VOCABULARIES));
    vi.stubGlobal('fetch', fetchMock);
    const failed = renderHook(() => useCertificateVocabularies());
    await waitFor(() => expect(failed.result.current.error).not.toBeNull());
    expect(failed.result.current.loaded).toBe(false);
    expect(failed.result.current.fonts).toEqual([]);

    const retried = renderHook(() => useCertificateVocabularies());
    await waitFor(() => expect(retried.result.current.loaded).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
