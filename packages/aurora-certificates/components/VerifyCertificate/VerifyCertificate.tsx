import { useTranslation } from 'react-i18next';
import { Container } from '@plone/quanta';
import DocumentTitle from '@plone/layout/components/DocumentTitle/DocumentTitle';
import type { CertificateVerification } from '../../helpers/backend';
import { certificateFileUrl } from '../../helpers/backend';
import CertificateCard from '../CertificateCard/CertificateCard';
import CertificateFingerprint from '../CertificateFingerprint/CertificateFingerprint';
import CertificateValues from '../CertificateValues/CertificateValues';

export interface VerifyCertificateProps {
  /** The certificate the URL names, or `null` when there is none. */
  verification: CertificateVerification | null;
}

/**
 * The page the QR code of a certificate opens: whether the certificate
 * is valid, and its details.
 */
export default function VerifyCertificate({
  verification,
}: VerifyCertificateProps) {
  const { t } = useTranslation();

  if (!verification) {
    return (
      <Container width="default" className="verify-certificate">
        <DocumentTitle>{t('certificates.verifyTitle')}</DocumentTitle>
        <p role="status">{t('certificates.verifyNotFound')}</p>
      </Container>
    );
  }

  return (
    <Container width="default" className="verify-certificate">
      <DocumentTitle>{t('certificates.verifyValid')}</DocumentTitle>
      <h2>{verification.title}</h2>
      <CertificateCard
        issued={verification.issued}
        file={verification.file}
        downloadUrl={certificateFileUrl(verification.uid)}
      />
      <CertificateValues values={verification.fields} />
      {verification.file?.sha256 && (
        <CertificateFingerprint hash={verification.file.sha256} />
      )}
    </Container>
  );
}
