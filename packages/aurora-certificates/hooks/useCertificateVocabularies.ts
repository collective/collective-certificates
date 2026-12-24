import { useEffect, useState } from 'react';
import { fetchVocabularies } from '../helpers/backend';
import type { CertificateVocabularies } from '../helpers/backend';

const EMPTY: CertificateVocabularies = {
  fonts: [],
  fields: [],
  fieldKinds: {},
  errorCorrections: [],
};

/** The request of this session, shared by every component that asks. */
let pending: Promise<CertificateVocabularies> | null = null;

/** Loads the vocabularies once per session: a failed request is retried. */
export function loadVocabularies(): Promise<CertificateVocabularies> {
  if (!pending) {
    pending = fetchVocabularies().catch((error: unknown) => {
      pending = null;
      throw error;
    });
  }
  return pending;
}

/** Forgets the loaded vocabularies. For tests. */
export function resetVocabularies(): void {
  pending = null;
}

export interface VocabulariesState extends CertificateVocabularies {
  loaded: boolean;
  error: unknown;
}

/**
 * Fonts, fields, field kinds and QR levels, loaded once per session. Until
 * they are, the lists are empty.
 */
export default function useCertificateVocabularies(): VocabulariesState {
  const [state, setState] = useState<VocabulariesState>({
    ...EMPTY,
    loaded: false,
    error: null,
  });
  useEffect(() => {
    let active = true;
    loadVocabularies().then(
      (vocabularies) => {
        if (active) setState({ ...vocabularies, loaded: true, error: null });
      },
      (error: unknown) => {
        if (active) setState({ ...EMPTY, loaded: false, error });
      },
    );
    return () => {
      active = false;
    };
  }, []);
  return state;
}
