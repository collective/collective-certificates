import { useTranslation } from 'react-i18next';
import { useDragAndDrop } from 'react-aria-components';
import { ArrowdownIcon, ArrowupIcon } from '@plone/icons';
import { Button, GridList, GridListItem } from '@plone/quanta';
import type { Element } from '@plone-collective/certificates/blueprint/model';

import '../../../styles/designer.css';

export interface ElementsListProps {
  elements: readonly Element[];
  selection: string | null;
  onSelect: (id: string) => void;
  /**
   * Move `id` to the place of `target`: drag and drop lands an element on
   * the place of the item it is dropped on, and the arrow buttons swap it
   * with a neighbour.
   */
  onReorder: (id: string, target: string) => void;
}

/**
 * The elements in drawing order, last on top. An element can be dragged to
 * another place in the list. The arrow buttons move it one place up or down
 * too, for the keyboard and for pointers that do not drag.
 */
export default function ElementsList({
  elements,
  selection,
  onSelect,
  onReorder,
}: ElementsListProps) {
  const { t } = useTranslation();
  const typeLabel = (type: Element['type']) =>
    t(
      `certificates.type${type === 'qrcode' ? 'Qrcode' : type === 'text' ? 'Text' : 'Image'}`,
    );

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder(event) {
      const target = String(event.target.key);
      for (const key of event.keys) {
        if (String(key) !== target) onReorder(String(key), target);
      }
    },
  });

  return (
    <nav
      className="certificate-elements"
      aria-labelledby="certificate-elements-title"
    >
      <h3 id="certificate-elements-title">{t('certificates.elements')}</h3>
      {elements.length === 0 ? (
        <p>{t('certificates.noElements')}</p>
      ) : (
        <>
          <p className="certificate-elements-hint">
            {t('certificates.elementsOrder')}
          </p>
          <GridList
            aria-label={t('certificates.elements')}
            selectionMode="none"
            dragAndDropHooks={dragAndDropHooks}
            className="certificate-elements-list"
          >
            {elements.map((element, index) => (
              <GridListItem
                key={element.id}
                id={element.id}
                textValue={element.id}
                className={element.id === selection ? 'selected' : undefined}
              >
                <span
                  data-element={element.id}
                  className="certificate-element-row"
                >
                  <button
                    type="button"
                    className="certificate-element-select"
                    aria-pressed={element.id === selection}
                    onClick={() => onSelect(element.id)}
                  >
                    <span className="certificate-element-type">
                      {typeLabel(element.type)}
                    </span>{' '}
                    {element.id}
                  </button>
                  <span className="certificate-element-order">
                    <Button
                      variant="icon"
                      size="S"
                      aria-label={t('certificates.moveUp', { id: element.id })}
                      isDisabled={index === 0}
                      onPress={() =>
                        onReorder(element.id, elements[index - 1].id)
                      }
                    >
                      <ArrowupIcon aria-hidden />
                    </Button>
                    <Button
                      variant="icon"
                      size="S"
                      aria-label={t('certificates.moveDown', {
                        id: element.id,
                      })}
                      isDisabled={index === elements.length - 1}
                      onPress={() =>
                        onReorder(element.id, elements[index + 1].id)
                      }
                    >
                      <ArrowdownIcon aria-hidden />
                    </Button>
                  </span>
                </span>
              </GridListItem>
            ))}
          </GridList>
        </>
      )}
    </nav>
  );
}
