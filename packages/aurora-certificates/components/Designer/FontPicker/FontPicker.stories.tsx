import type { Meta, StoryObj } from '@storybook/react-vite';
import FontPicker from './FontPicker';
import { expect, fn, within } from '../../../.storybook/test';
import { STORY_FONTS } from '../../../.storybook/fixtures';

const meta = {
  title: 'Certificates/Designer/FontPicker',
  component: FontPicker,
  parameters: { layout: 'padded' },
  args: {
    id: 'font-picker',
    value: 'inter',
    fonts: STORY_FONTS,
    onChange: fn(),
  },
} satisfies Meta<typeof FontPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /Font/ }),
    ).toHaveTextContent('Inter');
  },
};

export const MissingFont: Story = {
  args: { value: 'retired-font' },
};
