/**
 * Data for the stories and the tests: a small certificate on a plain page,
 * and the answers of the add-on's routes. Plain data, no side effects: see
 * `mock-api.ts` for the routes.
 */

import type { Blueprint, FieldData } from '@plone-collective/certificates/blueprint/model';
import type { CertificateVocabularies, CertificateVerification, Term } from '../helpers/backend';
import type { TemplateImage } from '../helpers/image';
import type { CertificateContent } from '../components/CertificateView/CertificateView';
import type { CertificateTemplateContent } from '../components/CertificateTemplateView/CertificateTemplateView';

export const STORY_BLUEPRINT: Blueprint = {
  version: 1,
  page: { width: 1754, height: 1240 },
  elements: [
    {
      id: 'title',
      type: 'text',
      x: 877,
      y: 260,
      anchor: 'middle',
      baseline: 'alphabetic',
      font: 'eb-garamond-bold',
      size: 90,
      color: '#102030',
      content: 'Certificate',
    },
    {
      id: 'name',
      type: 'text',
      x: 877,
      y: 520,
      anchor: 'middle',
      baseline: 'middle',
      font: 'inter-bold',
      size: 70,
      color: '#000000',
      content: '{{ full_name|upper }}',
      max_width: 1400,
      fit: 'shrink',
    },
    {
      id: 'period',
      type: 'text',
      x: 877,
      y: 700,
      anchor: 'middle',
      baseline: 'alphabetic',
      font: 'inter',
      size: 36,
      color: '#405060',
      content:
        'from {{ event_start_date|date }} to {{ event_end_date|date }}, a total of {{ total_hours }} hours.',
    },
    {
      id: 'qr',
      type: 'qrcode',
      x: 1450,
      y: 920,
      size: 240,
      content: '{{ verification_url }}',
      ec: 'M',
      fg: '#000000',
      bg: '#ffffff',
    },
  ],
};

export const STORY_FONTS: Term[] = [
  { token: 'inter', title: 'Inter' },
  { token: 'inter-bold', title: 'Inter Bold' },
  { token: 'eb-garamond', title: 'EB Garamond' },
  { token: 'eb-garamond-bold', title: 'EB Garamond Bold' },
  { token: 'caveat', title: 'Caveat' },
];

export const STORY_FIELDS: Term[] = [
  { token: 'full_name', title: 'Full name' },
  { token: 'event_name', title: 'Event name' },
  { token: 'event_start_date', title: 'Event start date' },
  { token: 'event_end_date', title: 'Event end date' },
  { token: 'responsible_person', title: 'Responsible person' },
  { token: 'total_hours', title: 'Total hours' },
  { token: 'certificate_uid', title: 'Certificate ID' },
  { token: 'verification_url', title: 'Verification URL' },
];

export const STORY_KINDS: Record<string, string> = {
  full_name: 'text',
  event_name: 'text',
  event_start_date: 'date',
  event_end_date: 'date',
  responsible_person: 'text',
  total_hours: 'text',
  certificate_uid: 'computed',
  verification_url: 'computed',
};

export const STORY_LEVELS: Term[] = [
  { token: 'L', title: 'Low (7%)' },
  { token: 'M', title: 'Medium (15%)' },
  { token: 'Q', title: 'Quartile (25%)' },
  { token: 'H', title: 'High (30%)' },
];

export const STORY_DATA: FieldData = {
  full_name: 'Patrick Stewart',
  event_name: 'Star Trek: Picard',
  event_start_date: '2026-05-26',
  event_end_date: '2026-06-09',
  responsible_person: 'Jean-Luc Picard',
  total_hours: '47',
  certificate_uid: '257e08fdcd07ff6fa3d1bc14f6aec321',
  verification_url:
    'https://example.org/verify/257e08fdcd07ff6fa3d1bc14f6aec321',
};

/** A plain background with a border, as a data URL. */
export const STORY_BACKGROUND = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1754" height="1240">' +
    '<rect width="1754" height="1240" fill="#fbf8f1"/>' +
    '<rect x="40" y="40" width="1674" height="1160" fill="none" ' +
    'stroke="#c9a14a" stroke-width="12"/></svg>',
)}`;

export const STORY_VOCABULARIES: CertificateVocabularies = {
  fonts: STORY_FONTS,
  fields: STORY_FIELDS,
  fieldKinds: STORY_KINDS,
  errorCorrections: STORY_LEVELS,
};

/** The images inside the story template. */
export const STORY_IMAGES: TemplateImage[] = [
  {
    id: 'signature',
    title: 'Signature',
    href: '/news/template/signature',
    url: '/news/template/signature/@@images/image',
  },
];

const UID = '257e08fdcd07ff6fa3d1bc14f6aec321';
const SHA256 = '9f2c1d7a4e6b8c03f5a1d2e9b7c4f6a8d0e1b3c5a7f9d2e4b6c8a0f1d3e5b7c9';

/** An issued certificate, as the content view gets it. */
export const STORY_CERTIFICATE: CertificateContent = {
  '@id': '/news/certificates/picard',
  UID,
  title: 'Certificate of participation',
  description: 'Star Trek: Picard, the online course of June 2026.',
  created: '2026-06-10T12:00:00+00:00',
  data: {
    full_name: 'Patrick Stewart',
    event_name: 'Star Trek: Picard',
    event_start_date: '2026-05-26',
    event_end_date: '2026-06-09',
    responsible_person: 'Jean-Luc Picard',
    total_hours: '47',
  },
  file: {
    download: '/news/certificates/picard/@@download/file/certificate.pdf',
    filename: 'certificate.pdf',
    'content-type': 'application/pdf',
    size: 84_321,
  },
  file_hash: SHA256,
};

/** The public details of the same certificate, as the verification page gets them. */
export const STORY_VERIFICATION: CertificateVerification = {
  uid: UID,
  title: 'Certificate of participation',
  issued: '2026-06-10T12:00:00+00:00',
  data: STORY_CERTIFICATE.data ?? {},
  fields: [
    { token: 'full_name', title: 'Full name', kind: 'text', value: 'Patrick Stewart' },
    { token: 'event_name', title: 'Event name', kind: 'text', value: 'Star Trek: Picard' },
    { token: 'event_start_date', title: 'Event start date', kind: 'date', value: '2026-05-26' },
    { token: 'event_end_date', title: 'Event end date', kind: 'date', value: '2026-06-09' },
    { token: 'total_hours', title: 'Total hours', kind: 'text', value: '47' },
    { token: 'certificate_uid', title: 'Certificate ID', kind: 'computed', value: UID },
  ],
  template: { uid: 'a1b2c3d4e5f60718293a4b5c6d7e8f90', title: 'Template' },
  file: {
    download: '/news/certificates/picard/@@download/file/certificate.pdf',
    filename: 'certificate.pdf',
    'content-type': 'application/pdf',
    size: 84_321,
    sha256: SHA256,
  },
};

/** A certificate template, as the template view gets it. */
export const STORY_TEMPLATE: CertificateTemplateContent = {
  '@id': '/news/template',
  title: 'Participation template',
  description: 'The template of the participation certificates.',
  background: { download: STORY_BACKGROUND, width: 1754, height: 1240 },
  blueprint: STORY_BLUEPRINT,
  sample_data: { full_name: 'Patrick Stewart', event_name: 'Star Trek: Picard' },
  date_format: null,
  items: [
    {
      '@id': '/news/template/signature',
      '@type': 'Image',
      id: 'signature',
      title: 'Signature',
    },
  ],
  '@components': { actions: { object: [{ id: 'edit' }] } },
};
