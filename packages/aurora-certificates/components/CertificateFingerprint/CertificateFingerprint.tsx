import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@plone/quanta';

import '../../styles/certificates.css';

export interface CertificateFingerprintProps {
  /** The SHA-256 of the certificate's file, as 64 hexadecimal characters. */
  hash: string;
}

/**
 * The SHA-256 of a certificate's file, with a button to copy it and a word
 * on what to compare it with.
 */
export default function CertificateFingerprint({
  hash,
}: CertificateFingerprintProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  // Browsers give the clipboard only to secure pages.
  const canCopy =
    typeof navigator !== 'undefined' && Boolean(navigator.clipboard);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="certificate-fingerprint">
      <h2>{t('certificates.fingerprintTitle')}</h2>
      <p className="certificate-fingerprint-help">
        {t('certificates.fingerprintHelp')}
      </p>
      <div className="certificate-fingerprint-value">
        <code data-testid="certificate-fingerprint">{hash}</code>
        {canCopy && (
          <Button variant="neutral" size="S" onPress={copy}>
            {copied
              ? t('certificates.fingerprintCopied')
              : t('certificates.fingerprintCopy')}
          </Button>
        )}
      </div>
    </section>
  );
}
