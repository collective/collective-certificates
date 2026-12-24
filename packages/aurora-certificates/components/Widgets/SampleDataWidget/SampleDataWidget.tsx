import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  Description,
  Input,
  Label,
  Modal,
  TextField,
} from '@plone/quanta';
import type { FormWidgetProps } from '@plone/types';
import { COMPUTED } from '../../../helpers/sampleData';
import type { Term } from '../../../helpers/backend';
import useCertificateVocabularies from '../../../hooks/useCertificateVocabularies';

import '../../../styles/cmsui.css';

export type SampleDataWidgetProps = FormWidgetProps<Record<
  string,
  string
> | null>;

/**
 * The values the dialog submitted, as the field stores them: strings only,
 * an emptied field left out.
 *
 * @param data The dialog's values, by field token.
 * @param fields The fields the sample data can set.
 */
export function sampleValues(
  data: Readonly<Record<string, unknown>>,
  fields: readonly Term[],
): Record<string, string> {
  const values: Record<string, string> = {};
  for (const { token } of fields) {
    const value = data[token];
    if (typeof value === 'string' && value !== '') values[token] = value;
  }
  return values;
}

/**
 * The `sample_data` field of a certificate template.
 *
 * A table shows the value of every field the template can print; Edit
 * opens a dialog with a field for each of them, dates with a date input.
 * Computed fields are filled by the system and not offered. Nothing is
 * saved here: the dialog changes the field's value, and the content form
 * saves it.
 */
export function SampleDataWidget({
  name,
  label,
  description,
  value,
  onChange,
  disabled,
  readOnly,
  invalid,
  errorMessage,
  className,
}: SampleDataWidgetProps) {
  const { t } = useTranslation();
  const { fields: all, fieldKinds } = useCertificateVocabularies();
  const [editing, setEditing] = useState(false);
  const current = useMemo(() => value ?? {}, [value]);
  const fields = all.filter(({ token }) => fieldKinds[token] !== COMPUTED);
  const id = `${name}-sample-data`;
  const editLabel = t('certificates.sampleEdit');

  return (
    <div
      className={['certificate-sample-data', className]
        .filter(Boolean)
        .join(' ')}
      role="group"
      aria-labelledby={`${id}-label`}
    >
      <div className="certificate-sample-data-header">
        <Label id={`${id}-label`}>{label}</Label>
        <Button
          type="button"
          variant="neutral"
          size="S"
          isDisabled={disabled || readOnly || fields.length === 0}
          className="certificate-sample-data-edit"
          aria-label={editLabel}
          onPress={() => setEditing(true)}
        >
          {editLabel}
        </Button>
      </div>
      {description && <Description>{description}</Description>}
      <table
        className="certificate-sample-data-table"
        data-testid="sample-data-table"
      >
        <thead>
          <tr>
            <th scope="col">{t('certificates.sampleField')}</th>
            <th scope="col">{t('certificates.sampleValue')}</th>
          </tr>
        </thead>
        <tbody>
          {fields.map(({ token, title: fieldTitle }) => (
            <tr key={token} data-field={token}>
              <th scope="row">{fieldTitle}</th>
              <td>
                {current[token] ?? (
                  <span className="certificate-sample-data-unset">
                    {t('certificates.sampleUnset')}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {invalid && errorMessage && (
        <p className="certificate-field-error" role="alert">
          {errorMessage}
        </p>
      )}
      <Modal
        isOpen={editing}
        onOpenChange={(isOpen) => {
          if (!isOpen) setEditing(false);
        }}
      >
        <Dialog
          aria-label={editLabel}
          className="certificate-sample-data-dialog"
        >
          <SampleDataForm
            fields={fields}
            kinds={fieldKinds}
            initial={current}
            onCancel={() => setEditing(false)}
            onSubmit={(data) => {
              onChange(sampleValues(data, fields));
              setEditing(false);
            }}
          />
        </Dialog>
      </Modal>
    </div>
  );
}

interface SampleDataFormProps {
  fields: readonly Term[];
  kinds: Readonly<Record<string, string>>;
  initial: Record<string, string>;
  onSubmit: (data: Record<string, string>) => void;
  onCancel: () => void;
}

/**
 * The fields of the sample data dialog: a text field per term, and a date
 * input for the date fields.
 */
function SampleDataForm({
  fields,
  kinds,
  initial,
  onSubmit,
  onCancel,
}: SampleDataFormProps) {
  const { t } = useTranslation();
  const [values, setValues] = useState<Record<string, string>>(initial);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    // The dialog portals out of the content form, but React still delivers
    // its events to the form around it: this submit stays here.
    event.stopPropagation();
    event.preventDefault();
    onSubmit(values);
  };
  return (
    <form
      className="certificate-sample-data-form"
      onSubmit={submit}
      aria-label={t('certificates.sampleData')}
    >
      <h2 className="certificate-sample-data-title">
        {t('certificates.sampleData')}
      </h2>
      {fields.map(({ token, title }) =>
        kinds[token] === 'date' ? (
          <div className="certificate-sample-data-date" key={token}>
            <Label htmlFor={`sample-${token}`}>{title}</Label>
            <Input
              id={`sample-${token}`}
              name={token}
              type="date"
              value={values[token] ?? ''}
              onChange={(event) =>
                setValues({ ...values, [token]: event.target.value })
              }
            />
          </div>
        ) : (
          <TextField
            key={token}
            name={token}
            label={title}
            value={values[token] ?? ''}
            onChange={(next) => setValues({ ...values, [token]: next })}
          />
        ),
      )}
      <div className="certificate-sample-data-actions">
        <Button type="button" variant="neutral" onPress={onCancel}>
          {t('certificates.cancel')}
        </Button>
        <Button type="submit" variant="primary" accent>
          {t('certificates.apply')}
        </Button>
      </div>
    </form>
  );
}
