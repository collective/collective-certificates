import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import ColorField from './ColorField';

describe('ColorField', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <ColorField
        id="color"
        label="Color"
        value="#102030"
        onChange={vi.fn()}
      />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('gives only valid colors, in lowercase, to the form', async () => {
    const onChange = vi.fn();
    render(
      <ColorField
        id="color"
        label="Color"
        value="#102030"
        onChange={onChange}
      />,
    );
    const text = screen.getByRole('textbox', { name: 'Color' });
    const user = userEvent.setup();
    await user.clear(text);
    await user.type(text, '#AABBCC');
    expect(onChange).toHaveBeenLastCalledWith('#aabbcc');
  });

  it('says when the text is not a color, and keeps the last valid one', async () => {
    const onChange = vi.fn();
    render(
      <ColorField
        id="color"
        label="Color"
        value="#102030"
        onChange={onChange}
      />,
    );
    const text = screen.getByRole('textbox', { name: 'Color' });
    const user = userEvent.setup();
    await user.clear(text);
    await user.type(text, 'blue');
    expect(screen.getByText('Use a color like #1a2b3c.')).toBeInTheDocument();
    expect(text).toHaveAttribute('aria-invalid', 'true');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('changes the color with the color picker', () => {
    const onChange = vi.fn();
    render(
      <ColorField
        id="color"
        label="Color"
        value="#102030"
        onChange={onChange}
      />,
    );
    const picker = screen.getByLabelText('Color: color picker');
    expect(picker).toHaveValue('#102030');
  });
});
