import type { Meta, StoryObj } from '@storybook/react-vite';
import VerifyCertificate from './VerifyCertificate';
import { expect, within } from '../../.storybook/test';
import { STORY_VERIFICATION } from '../../.storybook/fixtures';

const meta = {
  title: 'Certificates/VerifyCertificate',
  component: VerifyCertificate,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The page the QR code of a certificate opens: whether the certificate is valid, with its details and the fingerprint of its file.',
      },
    },
  },
  args: { verification: STORY_VERIFICATION },
} satisfies Meta<typeof VerifyCertificate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Valid: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', {
        level: 1,
        name: 'This certificate is valid',
      }),
    ).toBeInTheDocument();
  },
};

export const NotFound: Story = {
  args: { verification: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'No certificate with this ID was found.',
    );
  },
};
