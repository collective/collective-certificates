import type { Meta, StoryObj } from '@storybook/react-vite';
import Toolbar from './Toolbar';
import { expect, fn, within } from '../../../.storybook/test';

const meta = {
  title: 'Certificates/Designer/Toolbar',
  component: Toolbar,
  parameters: { layout: 'fullscreen' },
  args: {
    hasSelection: true,
    canUndo: true,
    canRedo: false,
    canZoomIn: true,
    canZoomOut: true,
    zoom: 0.25,
    showSample: true,
    applying: false,
    onAdd: fn(),
    onUndo: fn(),
    onRedo: fn(),
    onDuplicate: fn(),
    onDelete: fn(),
    onZoom: fn(),
    onToggleSample: fn(),
    onApply: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, userEvent }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Add text' }));
    await expect(args.onAdd).toHaveBeenCalledWith('text');
  },
};

export const NothingSelected: Story = {
  args: { hasSelection: false, canUndo: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Delete' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Undo' })).toBeDisabled();
  },
};

export const Applying: Story = {
  args: { applying: true },
};
