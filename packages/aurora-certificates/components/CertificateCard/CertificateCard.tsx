import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@plone/quanta';
import { fileType, sizeUnit } from '../../helpers/files';
import type { CertificateFile } from '../../helpers/files';
import { formatDate, formatNumber } from '../../helpers/format';

import '../../styles/certificates.css';

export interface CertificateCardProps {
  /** When the certificate was issued, as an ISO date. */
  issued: string;
  /** The certificate's file, or `null` when it has none. */
  file: Pick<CertificateFile, 'filename' | 'content-type' | 'size'> | null;
  /** Where the download button points. */
  downloadUrl: string;
  /** More buttons, shown after the download button. */
  children?: ReactNode;
}

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
};

/**
 * The card at the top of a certificate's pages: when it was issued and a
 * button to download it, with the file's type and size.
 */
export default function CertificateCard({
  issued,
  file,
  downloadUrl,
  children,
}: CertificateCardProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;

  const describeFile = () => {
    if (!file) return '';
    const { value, unit } = sizeUnit(file.size);
    return t('certificates.certificateFileDetails', {
      type: fileType(file),
      size: formatNumber(value, locale, {
        style: 'unit',
        unit,
        unitDisplay: 'short',
        maximumFractionDigits: unit === 'byte' ? 0 : 1,
      }),
    });
  };

  return (
    <section
      className="certificate-card"
      aria-label={t('certificates.certificateCardLabel')}
    >
      <svg
        className="certificate-card-icon"
        width="48"
        height="48"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="currentColor"
          d="M12 2l2.4 2.1 3.2-.2.9 3.1 2.7 1.8-1.2 3 1.2 3-2.7 1.8-.9 3.1-3.2-.2L12 22l-2.4-2.1-3.2.2-.9-3.1-2.7-1.8 1.2-3-1.2-3 2.7-1.8.9-3.1 3.2.2zm-1.1 13.6l5-5-1.4-1.4-3.6 3.6-1.6-1.6-1.4 1.4z"
        />
      </svg>
      <div className="certificate-card-body">
        <p className="certificate-issued">
          {t('certificates.verifyIssued', {
            date: formatDate(issued, locale, DATE_OPTIONS),
          })}
        </p>
        {!file && <p>{t('certificates.certificateFileMissing')}</p>}
        <div className="certificate-actions">
          {file && (
            <Link
              asButton
              variant="primary"
              accent
              href={downloadUrl}
              download={file.filename}
            >
              {t('certificates.downloadCertificate')}
            </Link>
          )}
          {children}
        </div>
        {file && <p className="certificate-file-details">{describeFile()}</p>}
      </div>
    </section>
  );
}
