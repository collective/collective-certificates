import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Checkbox,
  NumberField,
  Select,
  SelectItem,
  TextAreaField,
  TextField,
} from '@plone/quanta';
import { ERROR_CORRECTIONS } from '@plone-collective/certificates/blueprint/model';
import { idProblem } from '@plone-collective/certificates/blueprint/ops';
import type {
  Blueprint,
  Element,
  ErrorCorrection,
  ImageElement,
  QrElement,
  TextElement,
} from '@plone-collective/certificates/blueprint/model';
import { insertAt } from '../../../helpers/text';
import type { Term } from '../../../helpers/backend';
import AnchorField from '../AnchorField/AnchorField';
import ColorField from '../ColorField/ColorField';
import FieldPicker from '../FieldPicker/FieldPicker';
import FontPicker from '../FontPicker/FontPicker';

import '../../../styles/designer.css';

export interface PropertiesPanelProps {
  element: Element | null;
  blueprint: Blueprint;
  fonts: readonly Term[];
  fields: readonly Term[];
  kinds: Readonly<Record<string, string>>;
  errorCorrections: readonly Term[];
  /** The images an image element can show, by asset name. */
  assets: readonly AssetOption[];
  onChange: (patch: Partial<Element>) => void;
  onRename: (newId: string) => void;
}

export interface AssetOption {
  value: string;
  label: string;
}

interface NumberInputProps {
  id: string;
  label: string;
  value: number | undefined;
  min: number;
  onChange: (value: number | undefined) => void;
  optional?: boolean;
}

/** An integer field; empty clears an optional value. */
function IntegerField({
  id,
  label,
  value,
  min,
  onChange,
  optional = false,
}: NumberInputProps) {
  return (
    <NumberField
      id={id}
      label={label}
      value={value ?? Number.NaN}
      minValue={min}
      step={1}
      onChange={(raw) => {
        if (Number.isNaN(raw)) {
          if (optional) onChange(undefined);
          return;
        }
        const parsed = Math.round(raw);
        if (Number.isFinite(parsed) && parsed >= min) onChange(parsed);
      }}
    />
  );
}

interface ContentFieldProps {
  id: string;
  value: string;
  fields: readonly Term[];
  kinds: Readonly<Record<string, string>>;
  onChange: (value: string) => void;
}

/** The content textarea; the field picker inserts at the cursor. */
function ContentField({
  id,
  value,
  fields,
  kinds,
  onChange,
}: ContentFieldProps) {
  const { t } = useTranslation();
  // The wrapper finds the textarea, which the Quanta field doesn't expose.
  const wrapper = useRef<HTMLDivElement>(null);
  const caret = useRef<number | null>(null);
  const textarea = () => wrapper.current?.querySelector('textarea') ?? null;
  useEffect(() => {
    const node = textarea();
    if (caret.current !== null && node) {
      node.focus();
      node.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  });
  return (
    <>
      <div ref={wrapper} className="certificate-content-field">
        <TextAreaField
          id={`field-${id}`}
          name={id}
          label={t('certificates.content')}
          value={value}
          maxLength={500}
          onChange={onChange}
        />
      </div>
      <FieldPicker
        id={`${id}-field`}
        fields={fields}
        kinds={kinds}
        onInsert={(placeholder) => {
          const node = textarea();
          const [next, position] = insertAt(
            value,
            node?.selectionStart,
            node?.selectionEnd,
            placeholder,
          );
          caret.current = position;
          onChange(next);
        }}
      />
    </>
  );
}

/** The element's id, renamed only once the new value is valid and free. */
function IdField({
  element,
  blueprint,
  onRename,
}: {
  element: Element;
  blueprint: Blueprint;
  onRename: (id: string) => void;
}) {
  const { t } = useTranslation();
  const [text, setText] = useState(element.id);
  useEffect(() => setText(element.id), [element.id]);
  const problem = idProblem(blueprint, text, element.id);
  return (
    <TextField
      id="certificate-property-id"
      label={t('certificates.id')}
      isRequired
      value={text}
      isInvalid={Boolean(problem)}
      errorMessage={
        problem
          ? t(
              problem === 'invalid'
                ? 'certificates.idInvalid'
                : 'certificates.idTaken',
            )
          : undefined
      }
      onChange={(raw) => {
        setText(raw);
        if (raw !== element.id && !idProblem(blueprint, raw, element.id))
          onRename(raw);
      }}
    />
  );
}

function TextProperties({
  element,
  fonts,
  fields,
  kinds,
  onChange,
}: {
  element: TextElement;
  fonts: readonly Term[];
  fields: readonly Term[];
  kinds: Readonly<Record<string, string>>;
  onChange: (patch: Partial<TextElement>) => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <ContentField
        id="certificate-property-content"
        value={element.content}
        fields={fields}
        kinds={kinds}
        onChange={(content) => onChange({ content })}
      />
      <FontPicker
        id="certificate-property-font"
        value={element.font}
        fonts={fonts}
        onChange={(font) => onChange({ font })}
      />
      <IntegerField
        id="certificate-property-size"
        label={t('certificates.size')}
        value={element.size}
        min={1}
        onChange={(size) => size && onChange({ size })}
      />
      <ColorField
        id="certificate-property-color"
        label={t('certificates.color')}
        value={element.color}
        onChange={(color) => onChange({ color })}
      />
      <AnchorField
        id="certificate-property"
        anchor={element.anchor}
        baseline={element.baseline}
        onChange={onChange}
      />
      <IntegerField
        id="certificate-property-max-width"
        label={t('certificates.maxWidth')}
        value={element.max_width}
        min={1}
        optional
        onChange={(max_width) => onChange({ max_width })}
      />
      <Checkbox
        id="certificate-property-shrink"
        isDisabled={element.max_width === undefined}
        isSelected={element.fit === 'shrink'}
        onChange={(checked) =>
          onChange({ fit: checked ? 'shrink' : undefined })
        }
      >
        {t('certificates.shrink')}
      </Checkbox>
    </>
  );
}

function ImageProperties({
  element,
  assets,
  onChange,
}: {
  element: ImageElement;
  assets: readonly AssetOption[];
  onChange: (patch: Partial<ImageElement>) => void;
}) {
  const { t } = useTranslation();
  const [locked, setLocked] = useState(true);
  const ratio = element.width / element.height;
  // Keep an asset that no longer exists selectable, so it shows as missing.
  const options = assets.some((option) => option.value === element.asset)
    ? assets
    : [
        ...assets,
        {
          value: element.asset,
          label: t('certificates.assetMissing', { asset: element.asset }),
        },
      ];
  return (
    <>
      <Select
        id="certificate-property-asset"
        label={t('certificates.asset')}
        description={
          assets.length < 2 ? t('certificates.addImagesHint') : undefined
        }
        isRequired
        selectedKey={element.asset}
        items={options.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        onSelectionChange={(key) => {
          if (key !== null) onChange({ asset: String(key) });
        }}
      >
        {(item) => <SelectItem id={item.value}>{item.label}</SelectItem>}
      </Select>
      <IntegerField
        id="certificate-property-width"
        label={t('certificates.width')}
        value={element.width}
        min={1}
        onChange={(width) =>
          width &&
          onChange(
            locked
              ? { width, height: Math.max(1, Math.round(width / ratio)) }
              : { width },
          )
        }
      />
      <IntegerField
        id="certificate-property-height"
        label={t('certificates.height')}
        value={element.height}
        min={1}
        onChange={(height) =>
          height &&
          onChange(
            locked
              ? { height, width: Math.max(1, Math.round(height * ratio)) }
              : { height },
          )
        }
      />
      <Checkbox
        id="certificate-property-lock"
        isSelected={locked}
        onChange={(checked) => setLocked(checked)}
      >
        {t('certificates.lockRatio')}
      </Checkbox>
    </>
  );
}

function QrProperties({
  element,
  fields,
  kinds,
  errorCorrections,
  onChange,
}: {
  element: QrElement;
  fields: readonly Term[];
  kinds: Readonly<Record<string, string>>;
  errorCorrections: readonly Term[];
  onChange: (patch: Partial<QrElement>) => void;
}) {
  const { t } = useTranslation();
  const levels = errorCorrections.length
    ? errorCorrections
    : ERROR_CORRECTIONS.map((level) => ({ token: level, title: level }));
  return (
    <>
      <ContentField
        id="certificate-property-content"
        value={element.content}
        fields={fields}
        kinds={kinds}
        onChange={(content) => onChange({ content })}
      />
      <IntegerField
        id="certificate-property-size"
        label={t('certificates.size')}
        value={element.size}
        min={1}
        onChange={(size) => size && onChange({ size })}
      />
      <Select
        id="certificate-property-ec"
        label={t('certificates.errorCorrection')}
        isRequired
        selectedKey={element.ec}
        items={levels.map((level) => ({
          value: level.token,
          label: level.title,
        }))}
        onSelectionChange={(key) => {
          if (key !== null) onChange({ ec: String(key) as ErrorCorrection });
        }}
      >
        {(item) => <SelectItem id={item.value}>{item.label}</SelectItem>}
      </Select>
      <ColorField
        id="certificate-property-fg"
        label={t('certificates.foreground')}
        value={element.fg}
        onChange={(fg) => onChange({ fg })}
      />
      <ColorField
        id="certificate-property-bg"
        label={t('certificates.background')}
        value={element.bg}
        onChange={(bg) => onChange({ bg })}
      />
    </>
  );
}

/** The type's name, as the properties panel's title shows it. */
export function typeKey(type: Element['type']): string {
  return `certificates.type${type === 'qrcode' ? 'Qrcode' : type === 'text' ? 'Text' : 'Image'}`;
}

/**
 * Edit the selected element; every type has its id and position. The panel
 * takes Quanta's fields, in the order of Aurora's sidebars.
 */
export default function PropertiesPanel({
  element,
  blueprint,
  fonts,
  fields,
  kinds,
  errorCorrections,
  assets,
  onChange,
  onRename,
}: PropertiesPanelProps) {
  const { t } = useTranslation();
  return (
    <section
      className="certificate-properties"
      aria-labelledby="certificate-properties-title"
    >
      <header className="certificate-properties-header">
        <h2 id="certificate-properties-title">
          {t('certificates.properties')}
          {element && ` — ${t(typeKey(element.type))}`}
        </h2>
      </header>
      {!element ? (
        <p className="certificate-properties-empty">
          {t('certificates.selectElement')}
        </p>
      ) : (
        <div className="certificate-properties-fields">
          <IdField
            element={element}
            blueprint={blueprint}
            onRename={onRename}
          />
          <IntegerField
            id="certificate-property-x"
            label={t('certificates.x')}
            value={element.x}
            min={0}
            onChange={(x) => x !== undefined && onChange({ x })}
          />
          <IntegerField
            id="certificate-property-y"
            label={t('certificates.y')}
            value={element.y}
            min={0}
            onChange={(y) => y !== undefined && onChange({ y })}
          />
          {element.type === 'text' && (
            <TextProperties
              element={element}
              fonts={fonts}
              fields={fields}
              kinds={kinds}
              onChange={onChange as (patch: Partial<TextElement>) => void}
            />
          )}
          {element.type === 'image' && (
            <ImageProperties
              element={element}
              assets={assets}
              onChange={onChange as (patch: Partial<ImageElement>) => void}
            />
          )}
          {element.type === 'qrcode' && (
            <QrProperties
              element={element}
              fields={fields}
              kinds={kinds}
              errorCorrections={errorCorrections}
              onChange={onChange as (patch: Partial<QrElement>) => void}
            />
          )}
        </div>
      )}
    </section>
  );
}
