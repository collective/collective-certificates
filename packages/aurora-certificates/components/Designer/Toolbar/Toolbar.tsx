import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TooltipTrigger } from 'react-aria-components';
import {
  AddIcon,
  BinIcon,
  CheckboxIcon,
  CloseIcon,
  CopyIcon,
  DashIcon,
  EyeIcon,
  ImageIcon,
  RedoIcon,
  TextIcon,
  UndoIcon,
} from '@plone/icons';
import {
  Button,
  Toolbar as QuantaToolbar,
  ToggleButton,
  Tooltip,
} from '@plone/quanta';
import type { ElementType } from '@plone-collective/certificates/blueprint/model';

import '../../../styles/designer.css';

export interface ToolbarProps {
  hasSelection: boolean;
  canUndo: boolean;
  canRedo: boolean;
  canZoomIn: boolean;
  canZoomOut: boolean;
  zoom: number;
  showSample: boolean;
  applying: boolean;
  onAdd: (type: ElementType) => void;
  onUndo: () => void;
  onRedo: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onZoom: (direction: 1 | -1) => void;
  onToggleSample: (show: boolean) => void;
  onApply: () => void;
  onCancel: () => void;
}

/** The QR code icon, which the icon set does not have. */
function QrIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M3 3h7v7H3V3zm2 2v3h3V5H5zm9-2h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5zm11-2h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4-4h2v2h-2v-2zm0 4h2v2h-2v-2z"
      />
    </svg>
  );
}

interface ToolProps {
  label: string;
  icon: ReactNode;
  onPress: () => void;
  isDisabled?: boolean;
}

/** An icon button; its label is its accessible name and its tooltip. */
function Tool({ label, icon, onPress, isDisabled = false }: ToolProps) {
  return (
    <TooltipTrigger delay={400}>
      <Button
        variant="icon"
        aria-label={label}
        isDisabled={isDisabled}
        onPress={onPress}
        className="certificate-tool"
      >
        {icon}
      </Button>
      <Tooltip>{label}</Tooltip>
    </TooltipTrigger>
  );
}

/** Adding, editing, zoom and the apply/cancel pair, as icon buttons. */
export default function Toolbar(props: ToolbarProps) {
  const { t } = useTranslation();
  return (
    <QuantaToolbar
      aria-label={t('certificates.designer')}
      className="certificate-toolbar"
    >
      <div className="certificate-toolbar-group">
        <Tool
          label={t('certificates.addText')}
          icon={<TextIcon />}
          onPress={() => props.onAdd('text')}
        />
        <Tool
          label={t('certificates.addImage')}
          icon={<ImageIcon />}
          onPress={() => props.onAdd('image')}
        />
        <Tool
          label={t('certificates.addQr')}
          icon={<QrIcon />}
          onPress={() => props.onAdd('qrcode')}
        />
      </div>
      <div className="certificate-toolbar-group">
        <Tool
          label={t('certificates.undo')}
          icon={<UndoIcon />}
          onPress={props.onUndo}
          isDisabled={!props.canUndo}
        />
        <Tool
          label={t('certificates.redo')}
          icon={<RedoIcon />}
          onPress={props.onRedo}
          isDisabled={!props.canRedo}
        />
        <Tool
          label={t('certificates.duplicate')}
          icon={<CopyIcon />}
          onPress={props.onDuplicate}
          isDisabled={!props.hasSelection}
        />
        <Tool
          label={t('certificates.delete')}
          icon={<BinIcon />}
          onPress={props.onDelete}
          isDisabled={!props.hasSelection}
        />
      </div>
      <div className="certificate-toolbar-group">
        <Tool
          label={t('certificates.zoomOut')}
          icon={<DashIcon />}
          onPress={() => props.onZoom(-1)}
          isDisabled={!props.canZoomOut}
        />
        <span className="certificate-zoom" aria-live="polite">
          {t('certificates.zoomLevel', {
            percent: Math.round(props.zoom * 100),
          })}
        </span>
        <Tool
          label={t('certificates.zoomIn')}
          icon={<AddIcon />}
          onPress={() => props.onZoom(1)}
          isDisabled={!props.canZoomIn}
        />
        <TooltipTrigger delay={400}>
          <ToggleButton
            aria-label={t('certificates.showSample')}
            isSelected={props.showSample}
            onChange={props.onToggleSample}
            className="certificate-tool"
          >
            <EyeIcon aria-hidden />
          </ToggleButton>
          <Tooltip>{t('certificates.showSample')}</Tooltip>
        </TooltipTrigger>
      </div>
      <div className="certificate-toolbar-group certificate-toolbar-end">
        <Tool
          label={t('certificates.cancel')}
          icon={<CloseIcon />}
          onPress={props.onCancel}
        />
        <Button
          variant="primary"
          accent
          isDisabled={props.applying}
          onPress={props.onApply}
          className="certificate-tool certificate-tool-apply"
        >
          <CheckboxIcon aria-hidden />
          <span>
            {t(props.applying ? 'certificates.applying' : 'certificates.apply')}
          </span>
        </Button>
      </div>
    </QuantaToolbar>
  );
}
