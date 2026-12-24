import type { Meta, StoryObj } from '@storybook/react-vite';
import ElementsList from './ElementsList';
import { expect, fn, within } from '../../../.storybook/test';
import { STORY_BLUEPRINT } from '../../../.storybook/fixtures';

const meta = {
  title: 'Certificates/Designer/ElementsList',
  component: ElementsList,
  parameters: { layout: 'padded' },
  args: {
    elements: STORY_BLUEPRINT.elements,
    selection: 'name',
    onSelect: fn(),
    onReorder: fn(),
  },
} satisfies Meta<typeof ElementsList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, userEvent }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Move period down' }),
    );
    await expect(args.onReorder).toHaveBeenCalledWith('period', 'qr');
  },
};

export const Empty: Story = {
  args: { elements: [], selection: null },
};
