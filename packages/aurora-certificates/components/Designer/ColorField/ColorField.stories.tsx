import type { Meta, StoryObj } from '@storybook/react-vite';
import ColorField from './ColorField';
import { expect, fn, within } from '../../../.storybook/test';

const meta = {
  title: 'Certificates/Designer/ColorField',
  component: ColorField,
  parameters: { layout: 'padded' },
  args: {
    id: 'color',
    label: 'Color',
    value: '#102030',
    onChange: fn(),
  },
} satisfies Meta<typeof ColorField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('textbox', { name: 'Color' })).toHaveValue(
      '#102030',
    );
  },
};

export const Invalid: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Color' });
    await userEvent.clear(input);
    await userEvent.type(input, 'blue');
    await expect(
      canvas.getByText('Use a color like #1a2b3c.'),
    ).toBeInTheDocument();
  },
};
