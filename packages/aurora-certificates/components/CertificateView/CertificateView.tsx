import { useRouteLoaderData } from 'react-router';
import { useTranslation } from 'react-i18next';
import { flattenToAppURL } from '@plone/helpers';
import { Container, Link } from '@plone/quanta';
import DocumentTitle from '@plone/layout/components/DocumentTitle/DocumentTitle';
import type { RootLoaderData } from '@plone/types';
import useCertificateVocabularies from '../../hooks/useCertificateVocabularies';
import type { CertificateFile } from '../../helpers/files';
import CertificateCard from '../CertificateCard/CertificateCard';
import CertificateFingerprint from '../CertificateFingerprint/CertificateFingerprint';
import CertificateValues from '../CertificateValues/CertificateValues';

/** The serialized certificate the view shows. */
export interface CertificateContent {
  '@id': string;
  UID: string;
  title?: string;
  description?: string;
  created: string;
  data?: Record<string, unknown> | null;
  file?: CertificateFile | null;
  file_hash?: string | null;
}

export interface CertificateViewContentProps {
  content: CertificateContent;
}

/**
 * The view of an issued certificate, for the person it was issued to:
 * a button to download it, the values printed on it, and the fingerprint
 * of the file.
 */
export function CertificateViewContent({
  content,
}: CertificateViewContentProps) {
  const { t } = useTranslation();
  const { fields, fieldKinds } = useCertificateVocabularies();
  const data = content.data ?? {};
  // In the order of the fields vocabulary.
  const values = fields
    .filter((field) => field.token in data)
    .map((field) => ({
      ...field,
      kind: fieldKinds[field.token],
      value: String(data[field.token] ?? ''),
    }));
  const file = content.file ?? null;

  return (
    <Container width="default" className="view-wrapper certificate-view">
      <DocumentTitle>{content.title}</DocumentTitle>
      {content.description && (
        <p className="documentDescription">{content.description}</p>
      )}
      <CertificateCard
        issued={content.created}
        file={file}
        downloadUrl={file ? flattenToAppURL(file.download) : ''}
      >
        <Link asButton href={`/verify/${content.UID}`}>
          {t('certificates.checkCertificate')}
        </Link>
      </CertificateCard>
      <CertificateValues values={values} />
      {content.file_hash && <CertificateFingerprint hash={content.file_hash} />}
    </Container>
  );
}

/**
 * The certificate's view, for the route of its content: the content comes
 * from the root route's loader.
 */
export default function CertificateView() {
  const rootData = useRouteLoaderData<RootLoaderData>('root');
  // The portal type as a string: the content types of `@plone/types` don't list the add-on's.
  const portalType: string | undefined = rootData?.content['@type'];
  if (!rootData || portalType !== 'Certificate') {
    return null;
  }
  return (
    <CertificateViewContent
      content={rootData.content as unknown as CertificateContent}
    />
  );
}
