import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import AnchorField from './AnchorField';

describe('AnchorField', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <AnchorField
        id="anchor"
        anchor="middle"
        baseline="alphabetic"
        onChange={vi.fn()}
      />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('sets the horizontal alignment that is pressed', async () => {
    const onChange = vi.fn();
    render(
      <AnchorField
        id="anchor"
        anchor="middle"
        baseline="alphabetic"
        onChange={onChange}
      />,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('radio', { name: 'End' }));
    expect(onChange).toHaveBeenCalledWith({ anchor: 'end' });
  });

  it('sets the vertical position from the list', async () => {
    const onChange = vi.fn();
    render(
      <AnchorField
        id="anchor"
        anchor="start"
        baseline="alphabetic"
        onChange={onChange}
      />,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Vertical position/ }));
    await user.click(await screen.findByRole('option', { name: 'Hanging' }));
    expect(onChange).toHaveBeenCalledWith({ baseline: 'hanging' });
  });
});
