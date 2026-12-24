import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TextField } from '@plone/quanta';

const COLOR = /^#[0-9a-f]{6}$/;

export interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * A color picker beside a text input, for those who type colors or cannot
 * use the picker. Only valid `#rrggbb` values reach `onChange`.
 */
export default function ColorField({
  id,
  label,
  value,
  onChange,
}: ColorFieldProps) {
  const { t } = useTranslation();
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const invalid = !COLOR.test(text);
  const commit = (next: string) => {
    const normalized = next.trim().toLowerCase();
    setText(normalized);
    if (COLOR.test(normalized)) onChange(normalized);
  };
  return (
    <div className="certificate-color-field">
      <div className="certificate-color-inputs">
        <input
          type="color"
          aria-label={t('certificates.colorPicker', { label })}
          value={COLOR.test(value) ? value : '#000000'}
          onChange={(event) => commit(event.target.value)}
        />
        <TextField
          id={`field-${id}`}
          label={label}
          value={text}
          maxLength={7}
          isInvalid={invalid}
          errorMessage={invalid ? t('certificates.colorInvalid') : undefined}
          onChange={commit}
        />
      </div>
    </div>
  );
}
