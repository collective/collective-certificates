import { useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useRouteLoaderData } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button, Container, Link } from '@plone/quanta';
import DocumentTitle from '@plone/layout/components/DocumentTitle/DocumentTitle';
import { flattenToAppURL } from '@plone/helpers';
import type { RootLoaderData } from '@plone/types';
import { BACKGROUND_ASSET } from '@plone-collective/certificates/blueprint/model';
import { datePattern } from '@plone-collective/certificates/blueprint/dateFormats';
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';
import {
  ApiError,
  createCertificates,
  fetchCsvTemplate,
} from '../../helpers/backend';
import type { BatchIssue, BatchItem } from '../../helpers/backend';
import { readTextFile, saveCsvFile } from '../../helpers/csv';
import { imageSource, templateImages } from '../../helpers/image';
import type { ContentItem, ImageValue } from '../../helpers/image';
import { monthNames } from '../../helpers/months';
import { previewData } from '../../helpers/sampleData';
import useCertificateVocabularies from '../../hooks/useCertificateVocabularies';
import TemplatePreview from '../TemplatePreview/TemplatePreview';

import '../../styles/views.css';

/** The serialized certificate template the view shows. */
export interface CertificateTemplateContent {
  '@id': string;
  title?: string;
  description?: string;
  background?: ImageValue;
  blueprint?: Blueprint | null;
  sample_data?: Record<string, unknown> | null;
  date_format?: string | null;
  items?: ContentItem[];
  '@components'?: { actions?: { object?: { id: string }[] } };
}

export interface CertificateTemplateViewContentProps {
  content: CertificateTemplateContent;
}

/** What the CSV tools show after an upload. */
type Batch =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; items: BatchItem[]; total: number }
  | { status: 'failed'; issues: BatchIssue[]; generic: boolean };

/** The problem of a CSV upload that the server rejected, or a request that failed. */
function batchFailure(error: unknown): Batch {
  if (error instanceof ApiError) {
    return {
      status: 'failed',
      issues: error.issues,
      generic: error.issues.length === 0,
    };
  }
  return { status: 'failed', issues: [], generic: true };
}

/**
 * The view of a certificate template: the certificate drawn with the
 * sample data, and the images its design can show. Users who can edit the
 * template also get the CSV tools that issue certificates in bulk.
 */
export function CertificateTemplateViewContent({
  content,
}: CertificateTemplateViewContentProps) {
  const { t, i18n } = useTranslation();
  const vocabularies = useCertificateVocabularies();
  const canEdit =
    content['@components']?.actions?.object?.some(
      (action) => action.id === 'edit',
    ) ?? false;
  const [csvError, setCsvError] = useState(false);
  const [batch, setBatch] = useState<Batch>({ status: 'idle' });
  const fileInput = useRef<HTMLInputElement>(null);
  // The sample id and verification URL of the preview: the site is the one
  // the browser shows.
  const siteUrl = typeof window === 'undefined' ? '' : window.location.origin;
  const background = imageSource(content.background);
  const images = useMemo(() => templateImages(content.items), [content.items]);
  const backgroundUrl = background?.url;
  const assets = useMemo(() => {
    const found: Record<string, string> = {};
    for (const image of images) found[image.id] = image.url;
    if (backgroundUrl) found[BACKGROUND_ASSET] = backgroundUrl;
    return found;
  }, [images, backgroundUrl]);
  const data = useMemo(
    () =>
      previewData(
        vocabularies.fields,
        vocabularies.fieldKinds,
        content.sample_data,
        siteUrl,
      ),
    [
      vocabularies.fields,
      vocabularies.fieldKinds,
      content.sample_data,
      siteUrl,
    ],
  );
  const months = useMemo(() => monthNames(i18n.language), [i18n.language]);
  const fonts = useMemo(
    () => vocabularies.fonts.map((font) => font.token),
    [vocabularies.fonts],
  );

  const downloadCsv = async () => {
    setCsvError(false);
    try {
      const template = await fetchCsvTemplate(content['@id']);
      saveCsvFile(template.csv, template.filename);
    } catch {
      setCsvError(true);
    }
  };

  const uploadCsv = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    // Clear the input so that choosing the same file again fires a change.
    input.value = '';
    if (!file) return;
    setBatch({ status: 'loading' });
    try {
      const csv = await readTextFile(file);
      const created = await createCertificates(content['@id'], csv);
      setBatch({
        status: 'done',
        items: created.items,
        total: created.items_total,
      });
    } catch (error) {
      setBatch(batchFailure(error));
    }
  };

  // Only a row the server gives is shown as a line; row 0 is the whole
  // file, and a blueprint issue has no row at all.
  const describeIssue = (issue: BatchIssue) => {
    if (typeof issue.row !== 'number' || issue.row === 0) return issue.message;
    if (issue.column) {
      return t('certificates.csvErrorAt', {
        row: issue.row,
        column: issue.column,
        message: issue.message,
      });
    }
    return t('certificates.csvErrorLine', {
      row: issue.row,
      message: issue.message,
    });
  };

  const renderBatch = () => {
    if (batch.status === 'loading') {
      return (
        <p className="certificate-template-csv-status" role="status">
          {t('certificates.creatingCertificates')}
        </p>
      );
    }
    if (batch.status === 'done') {
      return (
        <div className="certificate-template-csv-status" role="status">
          <p>{t('certificates.certificatesCreated', { count: batch.total })}</p>
          <ul>
            {batch.items.map((item) => (
              <li key={item['@id']}>
                <Link href={flattenToAppURL(item['@id'])}>{item.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    if (batch.status === 'failed') {
      return (
        <div
          className="certificate-template-csv-status csv-errors"
          role="alert"
        >
          <p>{t('certificates.noCertificatesCreated')}</p>
          {batch.issues.length > 0 ? (
            <ul>
              {batch.issues.map((issue, index) => (
                <li key={index}>{describeIssue(issue)}</li>
              ))}
            </ul>
          ) : (
            batch.generic && <p>{t('certificates.createFailed')}</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Container
      width="default"
      className="view-wrapper certificate-template-view"
    >
      <DocumentTitle>{content.title}</DocumentTitle>
      {content.description && (
        <p className="documentDescription">{content.description}</p>
      )}
      {canEdit && (
        <section
          className="certificate-template-csv"
          aria-label={t('certificates.csvActions')}
        >
          <div className="certificate-template-csv-actions">
            <Button variant="primary" accent onPress={downloadCsv}>
              {t('certificates.downloadCsvTemplate')}
            </Button>
            <Button
              variant="primary"
              accent
              onPress={() => fileInput.current?.click()}
            >
              {t('certificates.createFromCsv')}
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept=".csv,text/csv"
              hidden
              aria-hidden="true"
              tabIndex={-1}
              data-testid="certificate-csv-input"
              onChange={uploadCsv}
            />
          </div>
          {csvError && (
            <p className="csv-errors" role="alert">
              {t('certificates.csvDownloadFailed')}
            </p>
          )}
          {renderBatch()}
        </section>
      )}
      {content.blueprint ? (
        <figure className="certificate-template-figure">
          {vocabularies.loaded ? (
            <TemplatePreview
              blueprint={content.blueprint}
              assets={assets}
              data={data}
              dateFormat={datePattern(content.date_format)}
              months={months}
              fonts={fonts}
            />
          ) : (
            <p role="status">{t('certificates.loading')}</p>
          )}
          <figcaption>{t('certificates.previewWithSampleData')}</figcaption>
        </figure>
      ) : (
        <p>{t('certificates.noDesign')}</p>
      )}
      <section
        className="certificate-template-images"
        aria-labelledby="certificate-template-images-title"
      >
        <h2 id="certificate-template-images-title">
          {t('certificates.templateImages')}
        </h2>
        {images.length === 0 ? (
          <p>{t('certificates.addImagesHint')}</p>
        ) : (
          <ul>
            {images.map((image) => (
              <li key={image.id}>
                <Link href={image.href}>
                  <img src={`${image.url}/thumb`} alt="" />
                  <span>{image.title}</span>
                </Link>
                <code>{image.id}</code>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}

/**
 * The template's view, for the route of its content: the content comes from
 * the root route's loader.
 */
export default function CertificateTemplateView() {
  const rootData = useRouteLoaderData<RootLoaderData>('root');
  // The portal type as a string: the content types of `@plone/types` don't list the add-on's.
  const portalType: string | undefined = rootData?.content['@type'];
  if (!rootData || portalType !== 'CertificateTemplate') {
    return null;
  }
  return (
    <CertificateTemplateViewContent
      content={rootData.content as unknown as CertificateTemplateContent}
    />
  );
}
