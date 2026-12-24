import type { Meta, StoryObj } from '@storybook/react-vite';
import AnchorField from './AnchorField';
import { expect, fn, within } from '../../../.storybook/test';

const meta = {
  title: 'Certificates/Designer/AnchorField',
  component: AnchorField,
  parameters: { layout: 'padded' },
  args: {
    id: 'anchor',
    anchor: 'middle',
    baseline: 'alphabetic',
    onChange: fn(),
  },
} satisfies Meta<typeof AnchorField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', { name: 'Center' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  },
};
