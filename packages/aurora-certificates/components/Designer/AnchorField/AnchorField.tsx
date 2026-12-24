import { useTranslation } from 'react-i18next';
import { AligncenterIcon, AlignleftIcon, AlignrightIcon } from '@plone/icons';
import {
  Label,
  Select,
  SelectItem,
  ToggleButton,
  ToggleButtonGroup,
} from '@plone/quanta';
import {
  ANCHORS,
  BASELINES,
} from '@plone-collective/certificates/blueprint/model';
import type {
  Anchor,
  Baseline,
} from '@plone-collective/certificates/blueprint/model';

export interface AnchorFieldProps {
  id: string;
  anchor: Anchor;
  baseline: Baseline;
  onChange: (patch: { anchor?: Anchor; baseline?: Baseline }) => void;
}

const ANCHOR_ICONS = {
  start: AlignleftIcon,
  middle: AligncenterIcon,
  end: AlignrightIcon,
};

/** Where a text sits relative to its point: horizontally and vertically. */
export default function AnchorField({
  id,
  anchor,
  baseline,
  onChange,
}: AnchorFieldProps) {
  const { t } = useTranslation();
  const anchorLabel = t('certificates.anchor');
  return (
    <>
      <div className="certificate-anchor" id={`${id}-anchor`}>
        <Label id={`${id}-anchor-label`}>{anchorLabel}</Label>
        <ToggleButtonGroup
          aria-labelledby={`${id}-anchor-label`}
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[anchor]}
          onSelectionChange={(keys) => {
            const [next] = [...keys];
            if (next !== undefined)
              onChange({ anchor: String(next) as Anchor });
          }}
        >
          {ANCHORS.map((value) => {
            const Icon = ANCHOR_ICONS[value];
            const name = t(
              `certificates.anchor${value[0].toUpperCase()}${value.slice(1)}`,
            );
            return (
              <ToggleButton key={value} id={value} aria-label={name}>
                <Icon aria-hidden />
              </ToggleButton>
            );
          })}
        </ToggleButtonGroup>
      </div>
      <Select
        id={`${id}-baseline`}
        label={t('certificates.baseline')}
        isRequired
        selectedKey={baseline}
        items={BASELINES.map((value) => ({
          value,
          label: t(
            `certificates.baseline${value[0].toUpperCase()}${value.slice(1)}`,
          ),
        }))}
        onSelectionChange={(key) => {
          if (key !== null) onChange({ baseline: String(key) as Baseline });
        }}
      >
        {(item) => <SelectItem id={item.value}>{item.label}</SelectItem>}
      </Select>
    </>
  );
}
