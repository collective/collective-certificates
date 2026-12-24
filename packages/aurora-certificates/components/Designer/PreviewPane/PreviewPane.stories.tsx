import type { Meta, StoryObj } from '@storybook/react-vite';
import PreviewPane from './PreviewPane';
import { expect, within } from '../../../.storybook/test';

const meta = {
  title: 'Certificates/Designer/PreviewPane',
  component: PreviewPane,
  parameters: { layout: 'padded' },
  args: { templatePath: '/news/template' },
} satisfies Meta<typeof PreviewPane>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Saved: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('img', { name: 'Server preview' }),
    ).toHaveAttribute('src', '/@certificate-preview/news/template?format=png');
  },
};

export const Unsaved: Story = {
  args: { templatePath: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText('Save the template to see the server preview.'),
    ).toBeInTheDocument();
  },
};
