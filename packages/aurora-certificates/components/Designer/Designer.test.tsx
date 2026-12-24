import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import Designer, { type DesignerProps } from './Designer';
import {
  STORY_BACKGROUND,
  STORY_BLUEPRINT,
  STORY_DATA,
  STORY_FIELDS,
  STORY_FONTS,
  STORY_IMAGES,
  STORY_KINDS,
  STORY_LEVELS,
} from '../../.storybook/fixtures';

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

function props(overrides: Partial<DesignerProps> = {}): DesignerProps {
  return {
    blueprint: STORY_BLUEPRINT,
    templatePath: '/news/template',
    assets: {
      background: { url: STORY_BACKGROUND, width: 1754, height: 1240 },
      images: STORY_IMAGES,
    },
    fonts: STORY_FONTS,
    fields: STORY_FIELDS,
    fieldKinds: STORY_KINDS,
    errorCorrections: STORY_LEVELS,
    data: STORY_DATA,
    dateFormat: '%d/%m/%Y',
    months: MONTHS,
    onApply: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
}

/** A key press on the page, as the designer's window listener gets it. */
const press = (key: string) => fireEvent.keyDown(document.body, { key });

beforeEach(() => {
  // jsdom has no canvas: the designer then measures text by its nominal sizes.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Designer', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<Designer {...props()} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('lists the elements, and shows the properties of the one selected', async () => {
    render(<Designer {...props()} />);
    expect(
      screen.getByRole('heading', { name: 'Properties' }),
    ).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Text name/ }));
    expect(
      screen.getByRole('heading', { name: 'Properties — Text' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Selected: name')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Identifier' })).toHaveValue(
      'name',
    );
  });

  it('moves the selected element with the arrow keys, by the nudge step', async () => {
    render(<Designer {...props()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Text title/ }));
    press('ArrowRight');
    expect(screen.getByRole('textbox', { name: 'X' })).toHaveValue('878');
    press('ArrowDown');
    expect(screen.getByRole('textbox', { name: 'Y' })).toHaveValue('261');
  });

  it('deletes the selected element with the Delete key, and undoes it', async () => {
    render(<Designer {...props()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Text period/ }));
    press('Delete');
    expect(screen.queryByRole('button', { name: /Text period/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(
      screen.getByRole('button', { name: /Text period/ }),
    ).toBeInTheDocument();
  });

  it('adds a text element and selects it', async () => {
    render(<Designer {...props()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add text' }));
    expect(
      screen.getByRole('heading', { name: 'Properties — Text' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Selected: text/)).toBeInTheDocument();
  });

  it('applies the blueprint as it is now', async () => {
    const onApply = vi.fn();
    render(<Designer {...props({ onApply })} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onApply).toHaveBeenCalledWith(STORY_BLUEPRINT);
  });

  it('closes at once when nothing was changed', async () => {
    const onCancel = vi.fn();
    render(<Designer {...props({ onCancel })} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('asks before discarding changes, and keeps editing when told to', async () => {
    const onCancel = vi.fn();
    render(<Designer {...props({ onCancel })} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Text title/ }));
    press('ArrowRight');
    press('Escape');
    const confirm = screen.getByRole('alertdialog');
    expect(
      within(confirm).getByText('Discard the changes made in the designer?'),
    ).toBeInTheDocument();
    expect(onCancel).not.toHaveBeenCalled();
    await user.click(
      within(confirm).getByRole('button', { name: 'Keep editing' }),
    );
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('discards the changes when the user confirms', async () => {
    const onCancel = vi.fn();
    render(<Designer {...props({ onCancel })} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Text title/ }));
    press('ArrowRight');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Discard' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('closes with Escape when nothing was changed', () => {
    const onCancel = vi.fn();
    render(<Designer {...props({ onCancel })} />);
    press('Escape');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('lists the problems of the design, and of the server', () => {
    const { rerender } = render(
      <Designer
        {...props({
          blueprint: {
            ...STORY_BLUEPRINT,
            elements: [{ ...STORY_BLUEPRINT.elements[0], x: 5000 }],
          },
        })}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'title: the element does not fit on the page.',
    );
    rerender(
      <Designer
        {...props({
          applyFailed: true,
          serverErrors: [
            {
              element: null,
              path: '/elements',
              message: 'The server refused.',
            },
          ],
        })}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('The server refused.');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The preview cannot be drawn: @validate-blueprint',
    );
  });

  it('offers to fit the template to a background of another size', async () => {
    render(
      <Designer
        {...props({
          assets: {
            background: { url: STORY_BACKGROUND, width: 2000, height: 1000 },
            images: [],
          },
        })}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'The page is 1754×1240 but the background is 2000×1000.',
    );
    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', { name: 'Fit template to background' }),
    );
    expect(screen.queryByRole('status')).toBeNull();
  });
});
