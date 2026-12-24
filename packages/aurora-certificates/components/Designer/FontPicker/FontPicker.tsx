import { useTranslation } from 'react-i18next';
import { Select, SelectItem } from '@plone/quanta';
import type { Term } from '../../../helpers/backend';

export interface FontPickerProps {
  id: string;
  value: string;
  fonts: readonly Term[];
  onChange: (token: string) => void;
}

/** Choose a font; each family is shown in itself. */
export default function FontPicker({
  id,
  value,
  fonts,
  onChange,
}: FontPickerProps) {
  const { t } = useTranslation();
  // A font that is no longer available stays selectable, so it shows.
  const options = fonts.some((font) => font.token === value)
    ? fonts
    : [{ token: value, title: value }, ...fonts];
  return (
    <Select
      id={id}
      label={t('certificates.font')}
      isRequired
      selectedKey={value}
      items={options.map((font) => ({ value: font.token, label: font.title }))}
      onSelectionChange={(key) => {
        if (key !== null) onChange(String(key));
      }}
    >
      {(item) => (
        <SelectItem id={item.value} textValue={item.label}>
          <span
            className="certificate-font-option"
            style={{ fontFamily: `"${item.value}"` }}
          >
            {item.label}
          </span>
        </SelectItem>
      )}
    </Select>
  );
}
