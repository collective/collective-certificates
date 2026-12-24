import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  canvasMeasure,
  shrinkSize,
} from '@plone-collective/certificates/blueprint/metrics';
import { nominalSize } from '@plone-collective/certificates/blueprint/svg';
import { BACKGROUND_ASSET } from '@plone-collective/certificates/blueprint/model';
import { validate } from '@plone-collective/certificates/blueprint/validate';
import type {
  Blueprint,
  FieldData,
  ValidationIssue,
} from '@plone-collective/certificates/blueprint/model';
import { DEFAULT_DESIGNER } from '../../config/settings';
import type { DesignerSettings } from '../../config/settings';
import type { ServerIssue, Term } from '../../helpers/backend';
import { naturalSize } from '../../helpers/image';
import type { ImageSource, TemplateImage } from '../../helpers/image';
import { commandFor, isTypingTarget } from '../../helpers/keyboard';
import type { Guides } from '../../helpers/snapping';
import useDesigner, { nextZoom } from '../../hooks/useDesigner';
import useFontFaces from '../../hooks/useFontFaces';
import { Button } from '@plone/quanta';
import ElementsList from './ElementsList/ElementsList';
import MoveableLayer from './MoveableLayer/MoveableLayer';
import PreviewPane from './PreviewPane/PreviewPane';
import PropertiesPanel from './PropertiesPanel/PropertiesPanel';
import Stage from './Stage/Stage';
import Toolbar from './Toolbar/Toolbar';

import '../../styles/designer.css';

export interface DesignerProps {
  blueprint: Blueprint;
  /** The saved template's path, for the server preview; `null` when adding. */
  templatePath: string | null;
  /** The background, and the Image items inside the template. */
  assets: { background: ImageSource | null; images: readonly TemplateImage[] };
  fonts: readonly Term[];
  fields: readonly Term[];
  fieldKinds: Readonly<Record<string, string>>;
  errorCorrections: readonly Term[];
  /** Values the stage draws placeholders with. */
  data: FieldData;
  dateFormat?: string;
  months?: readonly string[];
  settings?: DesignerSettings;
  /** Problems the server found in the last applied blueprint. */
  serverErrors?: readonly ServerIssue[];
  /** Whether the last apply could not reach the server. */
  applyFailed?: boolean;
  applying?: boolean;
  onApply: (blueprint: Blueprint) => void;
  onCancel: () => void;
}

/** The full-screen editor of a template's blueprint. */
export default function Designer({
  blueprint: initial,
  templatePath,
  assets,
  fonts,
  fields,
  fieldKinds,
  errorCorrections,
  data,
  dateFormat,
  months,
  settings = DEFAULT_DESIGNER,
  serverErrors = [],
  applyFailed = false,
  applying = false,
  onApply,
  onCancel,
}: DesignerProps) {
  const { t, i18n } = useTranslation();
  const { zoomSteps, nudgeStep, snapTolerance } = settings;
  const { state, dispatch, blueprint, selected, canUndo, canRedo, dirty } =
    useDesigner(initial, zoomSteps[Math.floor(zoomSteps.length / 2)] ?? 0.25);
  const [showSample, setShowSample] = useState(true);
  const [guides, setGuides] = useState<Guides | null>(null);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const tokens = useMemo(() => fonts.map((font) => font.token), [fonts]);
  const fontsReady = useFontFaces(tokens);
  const size = useMemo(() => {
    const measure = fontsReady ? canvasMeasure() : null;
    return measure ? shrinkSize(measure) : nominalSize;
  }, [fontsReady]);

  const [backgroundSize, setBackgroundSize] = useState<[number, number] | null>(
    null,
  );
  const background = assets.background;
  useEffect(() => {
    if (!background) return setBackgroundSize(null);
    if (background.width && background.height)
      return setBackgroundSize([background.width, background.height]);
    let active = true;
    naturalSize(background.url)
      .then((natural) => active && setBackgroundSize(natural))
      .catch(() => active && setBackgroundSize(null));
    return () => {
      active = false;
    };
  }, [background]);

  const urls = useMemo(() => {
    const found: Record<string, string> = {};
    for (const image of assets.images) found[image.id] = image.url;
    if (assets.background) found[BACKGROUND_ASSET] = assets.background.url;
    return found;
  }, [assets]);

  const assetOptions = useMemo(
    () => [
      { value: BACKGROUND_ASSET, label: t('certificates.assetBackground') },
      ...assets.images
        .filter((image) => image.id !== BACKGROUND_ASSET)
        .map((image) => ({ value: image.id, label: image.title })),
    ],
    [assets.images, t],
  );

  const issues: ValidationIssue[] = useMemo(
    () =>
      validate(blueprint, {
        fonts: new Set(tokens),
        fieldKinds,
        background: backgroundSize,
        assets: new Set(Object.keys(urls)),
      }),
    [blueprint, tokens, fieldKinds, backgroundSize, urls],
  );
  const mismatch =
    backgroundSize &&
    (backgroundSize[0] !== blueprint.page.width ||
      backgroundSize[1] !== blueprint.page.height);

  // Discarding unsaved work asks first, in the designer itself.
  const cancel = useCallback(() => {
    if (dirty) setConfirmingDiscard(true);
    else onCancel();
  }, [dirty, onCancel]);

  const zoom = useCallback(
    (direction: 1 | -1) =>
      dispatch({
        type: 'zoom',
        zoom: nextZoom(zoomSteps, state.zoom, direction),
      }),
    [dispatch, zoomSteps, state.zoom],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const command = commandFor(event, nudgeStep);
      if (!command) return;
      const id = state.selection;
      switch (command.type) {
        case 'cancel':
          cancel();
          break;
        case 'undo':
        case 'redo':
          dispatch({ type: command.type });
          break;
        case 'zoomIn':
          zoom(1);
          break;
        case 'zoomOut':
          zoom(-1);
          break;
        case 'delete':
          if (id) dispatch({ type: 'remove', id });
          break;
        case 'duplicate':
          if (id) dispatch({ type: 'duplicate', id });
          break;
        default:
          if (id)
            dispatch({ type: 'nudge', id, dx: command.dx, dy: command.dy });
      }
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cancel, dispatch, nudgeStep, state.selection, zoom]);

  /** The message of a problem: its code's, else the generic one. */
  const describe = (issue: ValidationIssue) => {
    // The codes of the core already name their message: `error_outside_page`.
    const key = `certificates.${issue.code}`;
    return i18n.exists(key)
      ? t(key, issue.values)
      : t('certificates.error_schema', {
          path: issue.path,
          detail: issue.code,
        });
  };

  const problemCount =
    issues.length + serverErrors.length + (applyFailed ? 1 : 0);
  return (
    <div className="certificate-designer" data-testid="certificate-designer">
      <Toolbar
        hasSelection={selected !== null}
        canUndo={canUndo}
        canRedo={canRedo}
        canZoomIn={state.zoom < zoomSteps[zoomSteps.length - 1]}
        canZoomOut={state.zoom > zoomSteps[0]}
        zoom={state.zoom}
        showSample={showSample}
        applying={applying}
        onAdd={(elementType) =>
          dispatch({
            type: 'add',
            elementType,
            font: tokens[0],
            asset: assets.images[0]?.id ?? BACKGROUND_ASSET,
          })
        }
        onUndo={() => dispatch({ type: 'undo' })}
        onRedo={() => dispatch({ type: 'redo' })}
        onDuplicate={() =>
          selected && dispatch({ type: 'duplicate', id: selected.id })
        }
        onDelete={() =>
          selected && dispatch({ type: 'remove', id: selected.id })
        }
        onZoom={zoom}
        onToggleSample={setShowSample}
        onApply={() => onApply(blueprint)}
        onCancel={cancel}
      />
      <p className="certificate-announce" aria-live="polite">
        {selected
          ? t('certificates.selected', { id: selected.id })
          : t('certificates.nothingSelected')}
      </p>
      {confirmingDiscard && (
        <div
          className="certificate-confirm"
          role="alertdialog"
          aria-labelledby="certificate-confirm-text"
        >
          <p id="certificate-confirm-text">
            {t('certificates.confirmDiscard')}
          </p>
          <div className="certificate-confirm-actions">
            <Button
              variant="neutral"
              onPress={() => setConfirmingDiscard(false)}
            >
              {t('certificates.keepEditing')}
            </Button>
            <Button variant="destructive" onPress={onCancel}>
              {t('certificates.discard')}
            </Button>
          </div>
        </div>
      )}
      {mismatch && backgroundSize && (
        <div className="certificate-banner" role="status">
          {t('certificates.pageMismatch', {
            pageWidth: blueprint.page.width,
            pageHeight: blueprint.page.height,
            width: backgroundSize[0],
            height: backgroundSize[1],
          })}{' '}
          <Button
            variant="neutral"
            size="S"
            onPress={() =>
              dispatch({
                type: 'fitPage',
                width: backgroundSize[0],
                height: backgroundSize[1],
              })
            }
          >
            {t('certificates.fitPage')}
          </Button>
        </div>
      )}
      <div className="certificate-designer-body">
        <ElementsList
          elements={blueprint.elements}
          selection={state.selection}
          onSelect={(id) => dispatch({ type: 'select', id })}
          onReorder={(id, target) => dispatch({ type: 'reorder', id, target })}
        />
        {/* The stage scrolls, so it must be reachable from the keyboard (axe's
            scrollable-region-focusable). A scrollable region is focusable by
            design, which the no-noninteractive-tabindex rule does not know. */}
        {/* eslint-disable jsx-a11y/no-noninteractive-tabindex */}
        <main
          className="certificate-designer-main"
          tabIndex={0}
          aria-label={t('certificates.stage')}
        >
          <Stage
            blueprint={blueprint}
            assets={urls}
            data={data}
            showSample={showSample}
            dateFormat={dateFormat}
            months={months}
            size={size}
            zoom={state.zoom}
            selection={state.selection}
            guides={guides}
            onSelect={(id) => dispatch({ type: 'select', id })}
            renderSelection={(element, box) => (
              <MoveableLayer
                key={element.id}
                element={element}
                box={box}
                zoom={state.zoom}
                blueprint={blueprint}
                snapTolerance={snapTolerance}
                onMove={(x, y) =>
                  dispatch({ type: 'move', id: element.id, x, y })
                }
                onResize={(patch) =>
                  dispatch({ type: 'update', id: element.id, patch })
                }
                onGuides={setGuides}
              />
            )}
          />
          {problemCount > 0 && (
            <section
              className="certificate-problems"
              role="alert"
              aria-labelledby="certificate-problems-title"
            >
              <h3 id="certificate-problems-title">
                {t('certificates.problems', { count: problemCount })}
              </h3>
              <ul>
                {issues.map((issue) => (
                  <li key={`local${issue.path}${issue.code}`}>
                    {describe(issue)}
                  </li>
                ))}
                {serverErrors.map((issue) => (
                  <li key={`server${issue.path}${issue.message}`}>
                    {issue.message}
                  </li>
                ))}
                {applyFailed && (
                  <li>
                    {t('certificates.noPreview', {
                      detail: '@validate-blueprint',
                    })}
                  </li>
                )}
              </ul>
            </section>
          )}
        </main>
        {/* eslint-enable jsx-a11y/no-noninteractive-tabindex */}
        <aside className="certificate-designer-side">
          <PropertiesPanel
            element={selected}
            blueprint={blueprint}
            fonts={fonts}
            fields={fields}
            kinds={fieldKinds}
            errorCorrections={errorCorrections}
            assets={assetOptions}
            onChange={(patch) =>
              selected && dispatch({ type: 'update', id: selected.id, patch })
            }
            onRename={(newId) =>
              selected && dispatch({ type: 'rename', id: selected.id, newId })
            }
          />
          <PreviewPane templatePath={templatePath} />
        </aside>
      </div>
    </div>
  );
}
