import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import MoveableLayer, { dragResult, resizeResult } from './MoveableLayer';
import { STORY_BLUEPRINT } from '../../../.storybook/fixtures';
import type {
  Element,
  ImageElement,
} from '@plone-collective/certificates/blueprint/model';

// The handles are Moveable's: the tests read the props it is given, and call
// its callbacks as a drag or a resize ends.
const moveable = vi.hoisted(() => ({
  props: null as Record<string, unknown> | null,
}));

/** Calls one of the callbacks Moveable was given, with the event it sends. */
const call = (name: string, event: unknown) =>
  (moveable.props?.[name] as (event: unknown) => void)(event);

vi.mock('react-moveable', () => ({
  default: (props: Record<string, unknown>) => {
    moveable.props = props;
    return null;
  },
}));

const title = STORY_BLUEPRINT.elements[0];
const image: ImageElement = {
  id: 'signature',
  type: 'image',
  x: 100,
  y: 200,
  width: 300,
  height: 150,
  asset: 'signature',
};

function renderLayer(
  element: Element = title,
  onMove = vi.fn(),
  onResize = vi.fn(),
  onGuides = vi.fn(),
) {
  const box = { x: element.x, y: element.y, width: 0, height: 0 };
  const result = render(
    <MoveableLayer
      element={element}
      box={box}
      zoom={0.25}
      blueprint={STORY_BLUEPRINT}
      snapTolerance={10}
      onMove={onMove}
      onResize={onResize}
      onGuides={onGuides}
    />,
  );
  return { ...result, onMove, onResize, onGuides };
}

describe('MoveableLayer', () => {
  it('has no accessibility violations', async () => {
    const { container } = renderLayer();
    expect((await axe(container)).violations).toEqual([]);
  });

  it('moves the element to where a drag ends, in page pixels', () => {
    const { container, onMove, onGuides } = renderLayer();
    const node = container.querySelector(
      '.certificate-selection',
    ) as HTMLElement;
    expect(moveable.props?.draggable).toBe(true);
    // 10 and 20 screen pixels at a zoom of 0.25 are 40 and 80 page pixels.
    call('onDragEnd', { target: node, lastEvent: { translate: [10, 20] } });
    expect(onMove).toHaveBeenCalledWith(917, 340);
    expect(onGuides).toHaveBeenLastCalledWith(null);
  });

  it('snaps a dragged element to the page center, and shows the guide', () => {
    const { onGuides } = renderLayer();
    const node = document.createElement('div');
    // The title's center is at 877; a drag of 0 keeps it on the guide.
    call('onDrag', {
      target: node,
      transform: 'translate(0px, 0px)',
      translate: [0, 0],
    });
    expect(onGuides).toHaveBeenLastCalledWith({
      vertical: [877],
      horizontal: [],
    });
  });

  it('gives a resized image its new size in page pixels', () => {
    const { container, onResize } = renderLayer(image);
    const node = container.querySelector(
      '.certificate-selection',
    ) as HTMLElement;
    call('onResizeEnd', {
      target: node,
      lastEvent: { width: 100, height: 50, drag: { beforeTranslate: [0, 0] } },
    });
    expect(onResize).toHaveBeenCalledWith({
      x: 100,
      y: 200,
      width: 400,
      height: 200,
    });
  });

  it('does not let a text element be resized', () => {
    renderLayer(title);
    expect(moveable.props?.resizable).toBe(false);
  });

  it('computes the drag result, snapped by the element box and kept on the page', () => {
    const box = { x: 877, y: 260, width: 0, height: 0 };
    // Within the snap distance of the page center: snapped onto it.
    expect(dragResult(title, box, [1, 0], 0.25, STORY_BLUEPRINT, 10).x).toBe(
      877,
    );
    // Never negative.
    expect(
      dragResult(title, box, [-10000, 0], 0.25, STORY_BLUEPRINT, 10).x,
    ).toBe(0);
  });

  it('computes the resize result, with QR codes kept square', () => {
    expect(resizeResult(image, 100, 50, [0, 0], 0.25)).toEqual({
      x: 100,
      y: 200,
      width: 400,
      height: 200,
    });
    const qr = STORY_BLUEPRINT.elements[3];
    expect(resizeResult(qr, 100, 80, [0, 0], 0.25)).toEqual({
      x: qr.x,
      y: qr.y,
      size: 400,
    });
  });
});
