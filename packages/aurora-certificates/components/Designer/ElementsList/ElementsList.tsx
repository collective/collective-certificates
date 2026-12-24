import { useTranslation } from 'react-i18next';
import { ArrowdownIcon, ArrowupIcon } from '@plone/icons';
import { Button } from '@plone/quanta';
import type { Element } from '@plone-collective/certificates/blueprint/model';

import '../../../styles/designer.css';

export interface ElementsListProps {
  elements: readonly Element[];
  selection: string | null;
  onSelect: (id: string) => void;
  /** Move `id` to the place of `target`: the element swaps with its neighbour. */
  onReorder: (id: string, target: string) => void;
}

/**
 * The elements in drawing order, last on top. Selecting one here is the
 * keyboard way to reach it; the arrow buttons move it up or down the order.
 */
export default function ElementsList({
  elements,
  selection,
  onSelect,
  onReorder,
}: ElementsListProps) {
  const { t } = useTranslation();
  const typeLabel = (type: Element['type']) =>
    t(`certificates.type${type === 'qrcode' ? 'Qrcode' : type === 'text' ? 'Text' : 'Image'}`);
  return (
    <nav className="certificate-elements" aria-labelledby="certificate-elements-title">
      <h3 id="certificate-elements-title">{t('certificates.elements')}</h3>
      {elements.length === 0 ? (
        <p>{t('certificates.noElements')}</p>
      ) : (
        <>
          <p className="certificate-elements-hint">{t('certificates.elementsOrder')}</p>
          <ol>
            {elements.map((element, index) => (
              <li
                key={element.id}
                data-element={element.id}
                className={element.id === selection ? 'selected' : undefined}
              >
                <button
                  type="button"
                  className="certificate-element-select"
                  aria-pressed={element.id === selection}
                  onClick={() => onSelect(element.id)}
                >
                  <span className="certificate-element-type">{typeLabel(element.type)}</span>{' '}
                  {element.id}
                </button>
                <span className="certificate-element-order">
                  <Button
                    variant="icon"
                    size="S"
                    aria-label={t('certificates.moveUp', { id: element.id })}
                    isDisabled={index === 0}
                    onPress={() => onReorder(element.id, elements[index - 1].id)}
                  >
                    <ArrowupIcon aria-hidden />
                  </Button>
                  <Button
                    variant="icon"
                    size="S"
                    aria-label={t('certificates.moveDown', { id: element.id })}
                    isDisabled={index === elements.length - 1}
                    onPress={() => onReorder(element.id, elements[index + 1].id)}
                  >
                    <ArrowdownIcon aria-hidden />
                  </Button>
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </nav>
  );
}
