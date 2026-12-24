import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Container } from '@plone/quanta';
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
  const { t, i18n } = useTranslation();
  // The route renders outside the app's page layout, which declares the
  // language of the document: declare it here.
  useEffect(() => {
    document.documentElement.lang = i18n.language || 'en';
  }, [i18n.language]);

  if (!verification) {
    return (
      <Container width="default" className="verify-certificate">
        <title>{t('certificates.verifyTitle')}</title>
        <h1>{t('certificates.verifyTitle')}</h1>
        <p role="status">{t('certificates.verifyNotFound')}</p>
      </Container>
    );
  }

  return (
    <Container width="default" className="verify-certificate">
      <title>{t('certificates.verifyValid')}</title>
      <h1>{t('certificates.verifyValid')}</h1>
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
