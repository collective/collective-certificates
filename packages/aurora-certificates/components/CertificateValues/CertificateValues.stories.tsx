import type { Meta, StoryObj } from '@storybook/react-vite';
import CertificateValues from './CertificateValues';
import { expect, within } from '../../.storybook/test';
import { STORY_VERIFICATION } from '../../.storybook/fixtures';

const meta = {
  title: 'Certificates/CertificateValues',
  component: CertificateValues,
  parameters: { layout: 'padded' },
  args: { values: STORY_VERIFICATION.fields },
} satisfies Meta<typeof CertificateValues>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('rowheader', { name: 'Full name' }),
    ).toBeInTheDocument();
    // Computed fields are left out.
    await expect(canvas.queryByText('Certificate ID')).toBeNull();
  },
};

export const Empty: Story = {
  args: { values: [] },
};
