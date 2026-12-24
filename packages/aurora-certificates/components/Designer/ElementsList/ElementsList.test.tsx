import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import ElementsList from './ElementsList';
import { STORY_BLUEPRINT } from '../../../.storybook/fixtures';

const props = () => ({
  elements: STORY_BLUEPRINT.elements,
  selection: 'name',
  onSelect: vi.fn(),
  onReorder: vi.fn(),
});

describe('ElementsList', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<ElementsList {...props()} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('lists the elements in drawing order, with their types', () => {
    const { container } = render(<ElementsList {...props()} />);
    const items = container.querySelectorAll('[data-element]');
    expect(
      Array.from(items).map((item) => (item as HTMLElement).dataset.element),
    ).toEqual(['title', 'name', 'period', 'qr']);
    expect(
      screen.getByRole('button', { name: /QR code qr/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Text name/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('selects an element when its button is pressed', async () => {
    const data = props();
    render(<ElementsList {...data} />);
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: /Text title/ }));
    expect(data.onSelect).toHaveBeenCalledWith('title');
  });

  it('moves an element one place up or down, swapping with its neighbour', async () => {
    const data = props();
    render(<ElementsList {...data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Move name up' }));
    await user.click(screen.getByRole('button', { name: 'Move name down' }));
    expect(data.onReorder.mock.calls).toEqual([
      ['name', 'title'],
      ['name', 'period'],
    ]);
    // The ends of the list can't move further.
    expect(
      screen.getByRole('button', { name: 'Move title up' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move qr down' })).toBeDisabled();
  });

  it('lets every element be dragged to another place', () => {
    const { container } = render(<ElementsList {...props()} />);
    // Without the drag hooks the rows are not draggable: this test fails then.
    const rows = container.querySelectorAll('[role="row"], [data-element]');
    const draggable = Array.from(
      container.querySelectorAll('[draggable="true"]'),
    );
    expect(draggable.length).toBe(4);
    expect(rows.length).toBeGreaterThan(0);
  });

  it('says there are no elements yet', async () => {
    const { container } = render(
      <ElementsList {...props()} elements={[]} selection={null} />,
    );
    expect(
      screen.getByText('No elements yet. Add one from the toolbar.'),
    ).toBeInTheDocument();
    expect((await axe(container)).violations).toEqual([]);
  });
});
