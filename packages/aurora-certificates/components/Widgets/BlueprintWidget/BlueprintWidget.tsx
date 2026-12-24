import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import config from '@plone/registry';
import { useFieldValue } from '@plone/helpers';
import {
  Button,
  Description,
  Dialog,
  FieldError,
  Label,
  Modal,
} from '@plone/quanta';
import { useWidgetContext } from '@plone/cmsui/components/Form/WidgetContext';
import type { FormWidgetProps } from '@plone/types';
import {
  BACKGROUND_ASSET,
  emptyBlueprint,
} from '@plone-collective/certificates/blueprint/model';
import { datePattern } from '@plone-collective/certificates/blueprint/dateFormats';
import { validate } from '@plone-collective/certificates/blueprint/validate';
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';
import { validateBlueprint } from '../../../helpers/backend';
import type { ServerIssue } from '../../../helpers/backend';
import { imageSource } from '../../../helpers/image';
import type { ImageValue } from '../../../helpers/image';
import { monthNames } from '../../../helpers/months';
import { previewData } from '../../../helpers/sampleData';
import useCertificateVocabularies from '../../../hooks/useCertificateVocabularies';
import useTemplateImages from '../../../hooks/useTemplateImages';
import { DEFAULT_DESIGNER } from '../../../config/settings';
import Designer from '../../Designer/Designer';
import TemplatePreview from '../../TemplatePreview/TemplatePreview';

import '../../../styles/cmsui.css';

export type BlueprintWidgetProps = FormWidgetProps<Blueprint | string | null>;

/** The stored value, as the blueprint it is. */
function parse(value: BlueprintWidgetProps['value']): Blueprint | null {
  if (!value) return null;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value) as Blueprint;
  } catch {
    return null;
  }
}

/**
 * The `blueprint` field of a certificate template: a preview of the
 * layout and the button that opens the designer. The designer reads the
 * template's background, sample data and date format from the form, which
 * the widget must be in.
 */
export function BlueprintWidget({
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
}: BlueprintWidgetProps) {
  const { t, i18n } = useTranslation();
  const { mode, path } = useWidgetContext();
  const background = imageSource(useFieldValue<ImageValue>('background'));
  const sampleData = useFieldValue<Record<string, unknown> | null>(
    'sample_data',
  );
  const dateFormatValue = useFieldValue<string | null>('date_format');
  const vocabularies = useCertificateVocabularies();
  const [open, setOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [serverErrors, setServerErrors] = useState<ServerIssue[]>([]);
  const [applyFailed, setApplyFailed] = useState(false);

  const blueprint =
    parse(value) ??
    emptyBlueprint(background?.width ?? 3508, background?.height ?? 2480);
  // A template that is being added has no URL yet, so the server can't check
  // its blueprint: the same rules run in the browser.
  const templatePath = mode === 'edit' ? path : null;
  const images = useTemplateImages(templatePath);
  const fontTokens = useMemo(
    () => vocabularies.fonts.map((font) => font.token),
    [vocabularies.fonts],
  );
  const siteUrl = typeof window === 'undefined' ? '' : window.location.origin;
  const data = useMemo(
    () =>
      previewData(
        vocabularies.fields,
        vocabularies.fieldKinds,
        sampleData,
        siteUrl,
      ),
    [vocabularies.fields, vocabularies.fieldKinds, sampleData, siteUrl],
  );
  const dateFormat = datePattern(dateFormatValue);
  const months = useMemo(() => monthNames(i18n.language), [i18n.language]);
  const backgroundUrl = background?.url;
  const assets = useMemo(() => {
    const found: Record<string, string> = {};
    for (const image of images) found[image.id] = image.url;
    if (backgroundUrl) found[BACKGROUND_ASSET] = backgroundUrl;
    return found;
  }, [images, backgroundUrl]);
  // The project's designer settings, with the defaults for the rest.
  const settings = {
    ...DEFAULT_DESIGNER,
    ...config.settings?.certificates?.designer,
  };

  const close = () => {
    setOpen(false);
    setServerErrors([]);
    setApplyFailed(false);
  };

  const apply = async (next: Blueprint) => {
    setApplyFailed(false);
    if (!templatePath) {
      const local = validate(next, {
        fonts: new Set(vocabularies.fonts.map((font) => font.token)),
        fieldKinds: vocabularies.fieldKinds,
        checkLayout: false,
      });
      if (local.length === 0) {
        onChange(next);
        close();
      }
      return;
    }
    setApplying(true);
    try {
      const result = await validateBlueprint(templatePath, next);
      if (result.valid) {
        onChange(next);
        close();
      } else {
        setServerErrors(result.errors);
      }
    } catch {
      setServerErrors([]);
      setApplyFailed(true);
    } finally {
      setApplying(false);
    }
  };

  const id = `${name}-blueprint`;
  const summary = blueprint.elements.length
    ? t('certificates.elementsCount', { count: blueprint.elements.length })
    : t('certificates.noElementsCount');

  return (
    <div
      className={['certificate-blueprint', className].filter(Boolean).join(' ')}
      role="group"
      aria-labelledby={`${id}-label`}
    >
      <Label id={`${id}-label`}>{label}</Label>
      {description && <Description>{description}</Description>}
      <div className="certificate-blueprint-widget">
        {/* The sample data needs the vocabularies: until they load, no preview. */}
        {vocabularies.loaded ? (
          <TemplatePreview
            blueprint={blueprint}
            assets={assets}
            data={data}
            dateFormat={dateFormat}
            months={months}
            fonts={fontTokens}
          />
        ) : (
          <p role="status">{t('certificates.loading')}</p>
        )}
        <p className="certificate-blueprint-summary">{summary}</p>
        {!background && (
          <p className="certificate-blueprint-hint">
            {t('certificates.uploadBackgroundFirst')}
          </p>
        )}
        <Button
          type="button"
          variant="neutral"
          accent
          isDisabled={disabled || readOnly || !background}
          onPress={() => setOpen(true)}
        >
          {t('certificates.openDesigner')}
        </Button>
      </div>
      {invalid && errorMessage && <FieldError>{errorMessage}</FieldError>}
      <Modal
        isOpen={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) close();
        }}
        isDismissable={false}
        isKeyboardDismissDisabled
        className="certificate-designer-modal"
      >
        <Dialog
          aria-label={t('certificates.designer')}
          className="certificate-designer-dialog"
        >
          <Designer
            blueprint={blueprint}
            templatePath={templatePath}
            assets={{ background, images }}
            fonts={vocabularies.fonts}
            fields={vocabularies.fields}
            fieldKinds={vocabularies.fieldKinds}
            errorCorrections={vocabularies.errorCorrections}
            data={data}
            dateFormat={dateFormat}
            months={months}
            settings={settings}
            serverErrors={serverErrors}
            applyFailed={applyFailed}
            applying={applying}
            onApply={apply}
            onCancel={close}
          />
        </Dialog>
      </Modal>
    </div>
  );
}

BlueprintWidget.displayName = 'BlueprintWidget';
