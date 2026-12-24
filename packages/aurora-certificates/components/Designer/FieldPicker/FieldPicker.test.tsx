import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import FieldPicker from './FieldPicker';
import { STORY_FIELDS, STORY_KINDS } from '../../../.storybook/fixtures';

const props = () => ({
  id: 'field-picker',
  fields: STORY_FIELDS,
  kinds: STORY_KINDS,
  onInsert: vi.fn(),
});

describe('FieldPicker', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<FieldPicker {...props()} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('inserts the placeholder of the field that is chosen', async () => {
    const data = props();
    render(<FieldPicker {...data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Insert field/ }));
    await user.click(await screen.findByRole('option', { name: 'Full name' }));
    expect(data.onInsert).toHaveBeenCalledWith('{{ full_name }}');
  });

  it('offers the date filter for the date fields only', async () => {
    render(<FieldPicker {...props()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Insert field/ }));
    const listbox = await screen.findByRole('listbox');
    expect(
      within(listbox).getByRole('option', {
        name: 'Event start date (formatted date)',
      }),
    ).toBeInTheDocument();
    expect(within(listbox).getAllByRole('option').length).toBe(
      STORY_FIELDS.length + 2,
    );
  });
});
