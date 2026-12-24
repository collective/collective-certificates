import { useTranslation } from 'react-i18next';
import { COMPUTED } from '../../helpers/sampleData';
import { formatDate } from '../../helpers/format';

import '../../styles/certificates.css';

/** A value printed on a certificate, with its field's title and kind. */
export interface CertificateValue {
  token: string;
  title: string;
  /** `text`, `date` or `computed`. */
  kind: string;
  value: string;
}

export interface CertificateValuesProps {
  values: CertificateValue[];
}

/**
 * The values printed on a certificate, as a table of field and value.
 * Computed and empty values are left out; with none left, nothing shows.
 */
export default function CertificateValues({ values }: CertificateValuesProps) {
  const { t, i18n } = useTranslation();
  const rows = values.filter(
    (field) => field.kind !== COMPUTED && field.value !== '',
  );
  if (rows.length === 0) return null;

  const formatValue = (field: CertificateValue) =>
    field.kind === 'date'
      ? formatDate(field.value, i18n.language, {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          timeZone: 'UTC',
        })
      : field.value;

  return (
    <section
      className="certificate-values"
      aria-labelledby="certificate-values-title"
    >
      <h2 id="certificate-values-title">
        {t('certificates.certificateValues')}
      </h2>
      <table className="certificate-values-table">
        <thead>
          <tr>
            <th scope="col">{t('certificates.sampleField')}</th>
            <th scope="col">{t('certificates.sampleValue')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((field) => (
            <tr key={field.token} data-field={field.token}>
              <th scope="row">{field.title}</th>
              <td>{formatValue(field)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
