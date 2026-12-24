import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import Toolbar, { type ToolbarProps } from './Toolbar';

function props(overrides: Partial<ToolbarProps> = {}): ToolbarProps {
  return {
    hasSelection: true,
    canUndo: true,
    canRedo: false,
    canZoomIn: true,
    canZoomOut: true,
    zoom: 0.25,
    showSample: true,
    applying: false,
    onAdd: vi.fn(),
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    onDuplicate: vi.fn(),
    onDelete: vi.fn(),
    onZoom: vi.fn(),
    onToggleSample: vi.fn(),
    onApply: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
}

describe('Toolbar', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<Toolbar {...props()} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('adds each kind of element', async () => {
    const onAdd = vi.fn();
    render(<Toolbar {...props({ onAdd })} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add text' }));
    await user.click(screen.getByRole('button', { name: 'Add image' }));
    await user.click(screen.getByRole('button', { name: 'Add QR code' }));
    expect(onAdd.mock.calls).toEqual([['text'], ['image'], ['qrcode']]);
  });

  it('disables what needs a selection or a step to undo', () => {
    render(
      <Toolbar
        {...props({ hasSelection: false, canUndo: false, canRedo: false })}
      />,
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Duplicate' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
  });

  it('shows the zoom level and steps it', async () => {
    const onZoom = vi.fn();
    render(<Toolbar {...props({ onZoom })} />);
    expect(screen.getByText('Zoom 25%')).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    await user.click(screen.getByRole('button', { name: 'Zoom out' }));
    expect(onZoom.mock.calls).toEqual([[1], [-1]]);
  });

  it('toggles the sample data, and applies or cancels the design', async () => {
    const onToggleSample = vi.fn();
    const onApply = vi.fn();
    const onCancel = vi.fn();
    render(<Toolbar {...props({ onToggleSample, onApply, onCancel })} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Show sample data' }));
    expect(onToggleSample).toHaveBeenCalledWith(false);
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows that the design is being checked, and cannot be applied twice', () => {
    render(<Toolbar {...props({ applying: true })} />);
    expect(screen.getByRole('button', { name: 'Checking…' })).toBeDisabled();
  });
});
