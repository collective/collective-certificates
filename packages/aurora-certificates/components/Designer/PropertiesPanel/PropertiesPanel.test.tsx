import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import PropertiesPanel, { type PropertiesPanelProps } from './PropertiesPanel';
import {
  STORY_BLUEPRINT,
  STORY_FIELDS,
  STORY_FONTS,
  STORY_KINDS,
  STORY_LEVELS,
} from '../../../.storybook/fixtures';

function props(
  overrides: Partial<PropertiesPanelProps> = {},
): PropertiesPanelProps {
  return {
    element: STORY_BLUEPRINT.elements[1],
    blueprint: STORY_BLUEPRINT,
    fonts: STORY_FONTS,
    fields: STORY_FIELDS,
    kinds: STORY_KINDS,
    errorCorrections: STORY_LEVELS,
    assets: [{ value: 'background', label: 'Background' }],
    onChange: vi.fn(),
    onRename: vi.fn(),
    ...overrides,
  };
}

describe('PropertiesPanel', () => {
  it('has no accessibility violations for a text element', async () => {
    const { container } = render(<PropertiesPanel {...props()} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('asks to select an element when none is selected', () => {
    render(<PropertiesPanel {...props({ element: null })} />);
    expect(
      screen.getByText('Select an element to edit it.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Properties' }),
    ).toBeInTheDocument();
  });

  it('shows the fields of a text element, with its type in the title', () => {
    render(<PropertiesPanel {...props()} />);
    expect(
      screen.getByRole('heading', { name: 'Properties — Text' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', { name: 'Content' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Font/ })).toHaveTextContent(
      'Inter Bold',
    );
    expect(screen.getByRole('textbox', { name: 'Size' })).toBeInTheDocument();
    // The name has a maximum width, so it can shrink to fit it.
    expect(
      screen.getByRole('checkbox', { name: 'Shrink to fit the maximum width' }),
    ).toBeChecked();
  });

  it('cannot shrink a text without a maximum width', () => {
    render(
      <PropertiesPanel {...props({ element: STORY_BLUEPRINT.elements[0] })} />,
    );
    expect(
      screen.getByRole('checkbox', { name: 'Shrink to fit the maximum width' }),
    ).toBeDisabled();
  });

  it('moves the element when its X is changed to a whole number', async () => {
    const onChange = vi.fn();
    render(<PropertiesPanel {...props({ onChange })} />);
    const x = screen.getByRole('textbox', { name: 'X' });
    const user = userEvent.setup();
    await user.clear(x);
    await user.type(x, '300');
    // The field commits what was typed when it loses focus.
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith({ x: 300 });
  });

  it('renames the element once the identifier is valid and free', async () => {
    const onRename = vi.fn();
    render(<PropertiesPanel {...props({ onRename })} />);
    const id = screen.getByRole('textbox', { name: 'Identifier' });
    const user = userEvent.setup();
    await user.clear(id);
    await user.type(id, 'holder');
    expect(onRename).toHaveBeenLastCalledWith('holder');
  });

  it('says why an identifier cannot be used, and does not rename to it', async () => {
    const onRename = vi.fn();
    render(
      <PropertiesPanel
        {...props({ onRename, element: STORY_BLUEPRINT.elements[1] })}
      />,
    );
    const id = screen.getByRole('textbox', { name: 'Identifier' });
    const user = userEvent.setup();
    await user.clear(id);
    await user.type(id, 'Not Valid');
    expect(screen.getByText(/Use a lowercase letter/)).toBeInTheDocument();
    expect(onRename).not.toHaveBeenCalled();
  });

  it('keeps the proportions of an image when its width changes', async () => {
    const onChange = vi.fn();
    const image = {
      id: 'signature',
      type: 'image' as const,
      x: 100,
      y: 200,
      width: 300,
      height: 150,
      asset: 'signature',
    };
    render(<PropertiesPanel {...props({ element: image, onChange })} />);
    expect(
      screen.getByRole('heading', { name: 'Properties — Image' }),
    ).toBeInTheDocument();
    const width = screen.getByRole('textbox', { name: 'Width' });
    const user = userEvent.setup();
    await user.clear(width);
    await user.type(width, '400');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith({ width: 400, height: 200 });
  });

  it('shows the error correction and the colors of a QR code', () => {
    render(
      <PropertiesPanel {...props({ element: STORY_BLUEPRINT.elements[3] })} />,
    );
    expect(
      screen.getByRole('heading', { name: 'Properties — QR code' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Error correction/ }),
    ).toHaveTextContent('Medium (15%)');
    expect(screen.getByRole('textbox', { name: 'Foreground' })).toHaveValue(
      '#000000',
    );
    expect(screen.getByRole('textbox', { name: 'Background' })).toHaveValue(
      '#ffffff',
    );
  });

  it('lists the fields the content can insert, and inserts the one chosen', async () => {
    const onChange = vi.fn();
    render(<PropertiesPanel {...props({ onChange })} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Insert field/ }));
    await user.click(
      await screen.findByRole('option', { name: 'Total hours' }),
    );
    expect(onChange).toHaveBeenCalledWith({
      content: expect.stringContaining('{{ total_hours }}'),
    });
  });
});
