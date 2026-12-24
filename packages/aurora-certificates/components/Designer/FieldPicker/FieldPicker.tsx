import { useTranslation } from 'react-i18next';
import { Select, SelectItem } from '@plone/quanta';
import { placeholderFor } from '../../../helpers/text';
import type { Term } from '../../../helpers/backend';

export interface FieldPickerProps {
  id: string;
  fields: readonly Term[];
  kinds: Readonly<Record<string, string>>;
  /** Receives the placeholder to insert, such as `{{ full_name }}`. */
  onInsert: (placeholder: string) => void;
}

/**
 * Choosing a field inserts its placeholder; date fields also offer `|date`.
 * The select keeps no value, so the same field can be inserted again.
 */
export default function FieldPicker({
  id,
  fields,
  kinds,
  onInsert,
}: FieldPickerProps) {
  const { t } = useTranslation();
  const choices = fields.flatMap(
    ({ token, title }): { value: string; label: string }[] => {
      const plain = { value: placeholderFor(token), label: title };
      if (kinds[token] !== 'date') return [plain];
      return [
        plain,
        {
          value: placeholderFor(token, 'date'),
          label: t('certificates.asDate', { title }),
        },
      ];
    },
  );
  return (
    <Select
      id={id}
      label={t('certificates.insertField')}
      placeholder={t('certificates.insert')}
      items={choices}
      isDisabled={choices.length === 0}
      selectedKey={null}
      onSelectionChange={(key) => {
        if (key !== null) onInsert(String(key));
      }}
    >
      {(item) => <SelectItem id={item.value}>{item.label}</SelectItem>}
    </Select>
  );
}
