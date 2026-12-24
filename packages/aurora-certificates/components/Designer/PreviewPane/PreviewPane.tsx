import { useTranslation } from 'react-i18next';
import { previewUrl } from '../../../helpers/backend';

import '../../../styles/designer.css';

export interface PreviewPaneProps {
  /** The saved template's path; `null` while it is being added. */
  templatePath: string | null;
  /** Changes the image URL so a new save is fetched again. */
  version?: string;
}

/** The server's rendering of the template as saved (`@preview`). */
export default function PreviewPane({
  templatePath,
  version,
}: PreviewPaneProps) {
  const { t } = useTranslation();
  const title = t('certificates.serverPreview');
  return (
    <section
      className="certificate-preview"
      aria-labelledby="certificate-preview-title"
    >
      <h3 id="certificate-preview-title">{title}</h3>
      {templatePath ? (
        <>
          <p>{t('certificates.serverPreviewNote')}</p>
          <img
            src={previewUrl(templatePath, version)}
            alt={title}
            loading="lazy"
            data-testid="certificate-server-preview"
          />
        </>
      ) : (
        <p>{t('certificates.serverPreviewUnsaved')}</p>
      )}
    </section>
  );
}
