import type { ComponentProps } from 'react';
import type {
  Element,
  TextElement,
} from '@plone-collective/certificates/blueprint/model';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import Stage, { literalBlueprint, stageSvg } from './Stage';
import {
  STORY_BACKGROUND,
  STORY_BLUEPRINT,
  STORY_DATA,
} from '../../../.storybook/fixtures';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function props(overrides: Partial<ComponentProps<typeof Stage>> = {}) {
  return {
    blueprint: STORY_BLUEPRINT,
    assets: { background: STORY_BACKGROUND },
    data: STORY_DATA,
    showSample: true,
    dateFormat: '%d/%m/%Y',
    months: MONTHS,
    zoom: 0.25,
    selection: null,
    guides: null,
    onSelect: vi.fn(),
    ...overrides,
  };
}

describe('Stage', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<Stage {...props()} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('draws the page at its zoom, with the elements as data attributes', () => {
    render(<Stage {...props()} />);
    const page = screen.getByTestId('certificate-stage');
    expect(page.style.width).toBe(`${1754 * 0.25}px`);
    expect(page.querySelector('[data-element="title"]')).not.toBeNull();
  });

  it('selects the element that is clicked, and clears the selection on the page', async () => {
    const onSelect = vi.fn();
    const { container } = render(<Stage {...props({ onSelect })} />);
    const user = userEvent.setup();
    await user.click(
      container.querySelector('[data-element="title"]') as HTMLElement,
    );
    expect(onSelect).toHaveBeenLastCalledWith('title');
    await user.click(screen.getByTestId('certificate-stage'));
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it('draws the guides of a move', () => {
    const { container } = render(
      <Stage {...props({ guides: { vertical: [877], horizontal: [260] } })} />,
    );
    expect(container.querySelector('.certificate-guide.vertical')).toHaveStyle({
      left: `${877 * 0.25}px`,
    });
    expect(
      container.querySelector('.certificate-guide.horizontal'),
    ).toHaveStyle({ top: `${260 * 0.25}px` });
  });

  it('shows the placeholders as written when the sample is hidden', () => {
    render(<Stage {...props({ showSample: false })} />);
    expect(screen.getByTestId('certificate-stage').innerHTML).toContain('{');
  });

  it('keeps the SVG ids apart from the page', () => {
    expect(stageSvg('<text id="a">x</text><svg id="b"></svg>')).toBe(
      '<text data-element="a">x</text><svg data-element="b"></svg>',
    );
    const literal = literalBlueprint(STORY_BLUEPRINT);
    expect(
      (literal.elements.find((element) => element.id === 'name') as TextElement)
        .content,
    ).toContain('{\u200b{');
  });

  it('says when the blueprint cannot be drawn', () => {
    render(
      <Stage
        {...props({
          blueprint: {
            ...STORY_BLUEPRINT,
            elements: [
              {
                ...STORY_BLUEPRINT.elements[0],
                type: 'unknown',
              } as unknown as Element,
            ],
          },
        })}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The preview cannot be drawn',
    );
  });
});
