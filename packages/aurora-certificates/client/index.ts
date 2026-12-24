import { apiRequest } from '@plone/client';
import type PloneClient from '@plone/client';
import type { RequestResponse } from '@plone/client';
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';
import type {
  CertificateVerification,
  CertificateVocabularies,
  CsvTemplate,
  Term,
} from '../helpers/backend';

/** The vocabularies a `@vocabularies` answer lists, as their terms. */
interface VocabularyAnswer {
  items?: Term[];
}

const terms = (answer: VocabularyAnswer | undefined): Term[] =>
  (answer?.items ?? []).map(({ token, title }) => ({ token, title }));

const VOCABULARIES = [
  'collective.certificates.Fonts',
  'collective.certificates.Fields',
  'collective.certificates.FieldKinds',
  'collective.certificates.QrErrorCorrection',
] as const;

/** The site's path as the REST API takes it: the root is the empty string. */
const contextOf = (path: string) =>
  path === '/' ? '' : path.replace(/\/+$/, '');

/**
 * The fonts, fields, field kinds and QR levels, in one answer. The four
 * vocabularies are read in the order of `VOCABULARIES`.
 */
export async function getCertificateVocabularies(
  this: PloneClient,
): Promise<RequestResponse<CertificateVocabularies>> {
  const answers = await Promise.all(
    VOCABULARIES.map((name) =>
      apiRequest('get', `/@vocabularies/${name}`, {
        config: this.config,
        params: { b_size: -1 },
      }),
    ),
  );
  const [fonts, fields, kinds, levels] = answers.map(
    (answer) => answer.data as VocabularyAnswer,
  );
  return {
    status: 200,
    data: {
      fonts: terms(fonts),
      fields: terms(fields),
      fieldKinds: Object.fromEntries(
        terms(kinds).map(({ token, title }) => [token, title]),
      ),
      errorCorrections: terms(levels),
    },
  };
}

/** `POST <path>/@validate-blueprint`: whether a blueprint is valid for a template. */
export async function validateCertificateBlueprint(
  this: PloneClient,
  { path, blueprint }: { path: string; blueprint: Blueprint },
): Promise<RequestResponse<{ valid: boolean; errors: unknown[] }>> {
  return apiRequest('post', `${contextOf(path)}/@validate-blueprint`, {
    config: this.config,
    data: { blueprint },
  });
}

/** `GET <path>/@certificates-csv`: the CSV file to fill in. */
export async function getCertificatesCsv(
  this: PloneClient,
  { path }: { path: string },
): Promise<RequestResponse<CsvTemplate>> {
  return apiRequest('get', `${contextOf(path)}/@certificates-csv`, {
    config: this.config,
  });
}

/** `POST <path>/@create-certificates`: one certificate per row of the CSV file. */
export async function createCertificates(
  this: PloneClient,
  { path, csv }: { path: string; csv: string },
): Promise<RequestResponse<{ items: unknown[]; items_total: number }>> {
  return apiRequest('post', `${contextOf(path)}/@create-certificates`, {
    config: this.config,
    data: { csv },
  });
}

/** `GET /@certificate-verification/<uid>`: the public details of a certificate. */
export async function getCertificateVerification(
  this: PloneClient,
  { uid }: { uid: string },
): Promise<RequestResponse<CertificateVerification>> {
  return apiRequest('get', `/@certificate-verification/${uid}`, {
    config: this.config,
  });
}

export const clientEndpoints = {
  getCertificateVocabularies,
  validateCertificateBlueprint,
  getCertificatesCsv,
  createCertificates,
  getCertificateVerification,
};

declare module '@plone/client' {
  interface PloneClientExtensions {
    getCertificateVocabularies: typeof getCertificateVocabularies;
    validateCertificateBlueprint: typeof validateCertificateBlueprint;
    getCertificatesCsv: typeof getCertificatesCsv;
    createCertificates: typeof createCertificates;
    getCertificateVerification: typeof getCertificateVerification;
  }
}
