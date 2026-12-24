/**
 * The certificates' side of the backend, as the browser sees it. The browser
 * never calls the Plone REST API: it calls the resource routes of this
 * add-on (`config/routes.ts`), which use the Plone client of the request.
 * The types here are the shapes those routes answer with.
 */
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';

/** A vocabulary term, as `@vocabularies` returns it. */
export interface Term {
  token: string;
  title: string;
}

/** The vocabularies the designer reads, as `GET /@certificate-vocabularies`. */
export interface CertificateVocabularies {
  fonts: Term[];
  fields: Term[];
  /** Kind of each field token: `text`, `date` or `computed`. */
  fieldKinds: Record<string, string>;
  errorCorrections: Term[];
}

/** An issue as `@validate-blueprint` returns it, message translated. */
export interface ServerIssue {
  element: string | null;
  path: string;
  message: string;
}

/** A field of an issued certificate, as `@certificate-verification` gives it. */
export interface VerificationField {
  token: string;
  title: string;
  /** `text`, `date` or `computed`. */
  kind: string;
  value: string;
}

/** The public details of an issued certificate. */
export interface CertificateVerification {
  uid: string;
  title: string;
  issued: string;
  data: Record<string, unknown>;
  fields: VerificationField[];
  template: { uid: string; title: string } | null;
  file: {
    download: string;
    filename: string;
    'content-type': string;
    size: number;
    /** SHA-256 of the file, as 64 hexadecimal characters. */
    sha256?: string | null;
  } | null;
}

/**
 * A problem in a CSV file, as `@create-certificates` returns it in a 400.
 * `row` is the line in the file (the header is 1, 0 is the whole file);
 * the blueprint errors of `@validate-blueprint` have no row.
 */
export interface BatchIssue {
  row?: number;
  column?: string | null;
  element?: string | null;
  path?: string;
  message: string;
}

/** A certificate created by `@create-certificates`, as a summary. */
export interface BatchItem {
  '@id': string;
  '@type'?: string;
  title: string;
}

/** The file `@certificates-csv` answers with. */
export interface CsvTemplate {
  filename: string;
  csv: string;
}

/** The resource routes of this add-on. */
export const VOCABULARIES_ROUTE = '/@certificate-vocabularies';
export const BLUEPRINT_ROUTE = '/@certificate-blueprint';
export const CSV_ROUTE = '/@certificate-csv';
export const FONT_ROUTE = '/@certificate-font';
export const FILE_ROUTE = '/@certificate-file';
export const PREVIEW_ROUTE = '/@certificate-preview';

/** An app path without its trailing slashes; the root is the empty string. */
export const contextOf = (path: string) =>
  path === '/' || path === '' ? '' : path.replace(/\/+$/, '');

/** A failed request: its status and the body the server answered with. */
export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown, message?: string) {
    super(message ?? `Request failed with ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }

  /** The problems of a CSV file, as `@create-certificates` lists them. */
  get issues(): BatchIssue[] {
    const errors = (this.body as { error?: { errors?: unknown } } | null)
      ?.error?.errors;
    return Array.isArray(errors) ? (errors as BatchIssue[]) : [];
  }
}

const requestJSON = async <T>(
  url: string,
  init: RequestInit = {},
): Promise<T> => {
  const response = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, body);
  }
  return body as T;
};

/** The vocabularies of the designer. */
export function fetchVocabularies(): Promise<CertificateVocabularies> {
  return requestJSON(VOCABULARIES_ROUTE);
}

/** Whether a blueprint is valid for a template (`@validate-blueprint`). */
export function validateBlueprint(
  templatePath: string,
  blueprint: Blueprint,
): Promise<{ valid: boolean; errors: ServerIssue[] }> {
  return requestJSON(`${BLUEPRINT_ROUTE}${contextOf(templatePath)}`, {
    method: 'POST',
    body: JSON.stringify({ blueprint }),
  });
}

/** The CSV file to fill in with a template's certificates (`@certificates-csv`). */
export function fetchCsvTemplate(templatePath: string): Promise<CsvTemplate> {
  return requestJSON(`${CSV_ROUTE}${contextOf(templatePath)}`);
}

/**
 * Creates one certificate per row of a CSV file (`@create-certificates`).
 * All or nothing: rejects with the problems of the file when there are any.
 */
export function createCertificates(
  templatePath: string,
  csv: string,
): Promise<{ items: BatchItem[]; items_total: number }> {
  return requestJSON(`${CSV_ROUTE}${contextOf(templatePath)}`, {
    method: 'POST',
    body: JSON.stringify({ csv }),
  });
}

/** The URL of a font file of the Fonts vocabulary. */
export const fontUrl = (token: string) =>
  `${FONT_ROUTE}/${encodeURIComponent(token)}`;

/** The URL of the certificate's file, by the certificate's UID. */
export const certificateFileUrl = (uid: string) =>
  `${FILE_ROUTE}/${encodeURIComponent(uid)}`;

/** The server's rendering of a template as saved, as a PNG. */
export const previewUrl = (templatePath: string, version?: string) =>
  `${PREVIEW_ROUTE}${contextOf(templatePath)}?format=png${
    version ? `&v=${encodeURIComponent(version)}` : ''
  }`;

interface SearchItem {
  '@id': string;
  UID?: string;
  id?: string;
  title?: string;
}

/**
 * The Image items inside a template, from the CMS UI's `@search` route, for
 * the widget: the form it edits has no contents.
 */
export async function fetchTemplateImages(
  templatePath: string,
  signal?: AbortSignal,
): Promise<SearchItem[]> {
  const params = new URLSearchParams({
    portal_type: 'Image',
    'path.query': contextOf(templatePath) || '/',
    'path.depth': '1',
    sort_on: 'getObjPositionInParent',
    b_size: '100',
    metadata_fields: 'UID',
  });
  const response = await requestJSON<{ items?: SearchItem[] }>(
    `/@search?${params}`,
    { signal },
  );
  return response.items ?? [];
}
