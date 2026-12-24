import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import FontPicker from './FontPicker';
import { STORY_FONTS } from '../../../.storybook/fixtures';

describe('FontPicker', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <FontPicker
        id="font"
        value="inter"
        fonts={STORY_FONTS}
        onChange={vi.fn()}
      />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('shows the chosen font, and offers each font in its own family', async () => {
    render(
      <FontPicker
        id="font"
        value="inter"
        fonts={STORY_FONTS}
        onChange={vi.fn()}
      />,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Font/ }));
    const listbox = await screen.findByRole('listbox');
    const option = within(listbox).getByRole('option', {
      name: 'EB Garamond Bold',
    });
    expect(option.querySelector('.certificate-font-option')).toHaveStyle({
      fontFamily: '"eb-garamond-bold"',
    });
  });

  it('changes the font to the one chosen', async () => {
    const onChange = vi.fn();
    render(
      <FontPicker
        id="font"
        value="inter"
        fonts={STORY_FONTS}
        onChange={onChange}
      />,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Font/ }));
    await user.click(await screen.findByRole('option', { name: 'Caveat' }));
    expect(onChange).toHaveBeenCalledWith('caveat');
  });

  it('keeps a font that is no longer available, so it shows', async () => {
    render(
      <FontPicker
        id="font"
        value="retired"
        fonts={STORY_FONTS}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: /Font/ })).toHaveTextContent(
      'retired',
    );
  });
});
