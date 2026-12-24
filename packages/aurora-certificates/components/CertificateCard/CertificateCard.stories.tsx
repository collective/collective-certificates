import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from '@plone/quanta';
import CertificateCard from './CertificateCard';
import { expect, within } from '../../.storybook/test';
import { STORY_CERTIFICATE } from '../../.storybook/fixtures';

const meta = {
  title: 'Certificates/CertificateCard',
  component: CertificateCard,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The card at the top of a certificate: the date it was issued, the download button with the file type and size, and any more buttons.',
      },
    },
  },
  args: {
    issued: STORY_CERTIFICATE.created,
    file: STORY_CERTIFICATE.file,
    downloadUrl: STORY_CERTIFICATE.file?.download ?? '',
  },
} satisfies Meta<typeof CertificateCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithFile: Story = {
  args: {
    children: (
      <Link asButton href="/verify/257e08fdcd07ff6fa3d1bc14f6aec321">
        Check that this certificate is valid
      </Link>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('link', { name: 'Download certificate' }),
    ).toHaveAttribute('download', 'certificate.pdf');
  },
};

export const WithoutFile: Story = {
  args: { file: null, downloadUrl: '' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText('The file of this certificate is not available.'),
    ).toBeInTheDocument();
  },
};
