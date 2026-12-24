import type { Meta, StoryObj } from '@storybook/react-vite';
import { CertificateViewContent } from './CertificateView';
import { expect, within } from '../../.storybook/test';
import '../../.storybook/mock-api';
import { STORY_CERTIFICATE } from '../../.storybook/fixtures';

const meta = {
  title: 'Certificates/CertificateView',
  component: CertificateViewContent,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The view of an issued certificate: the download button, the values printed on it and the fingerprint of the file.',
      },
    },
  },
  args: { content: STORY_CERTIFICATE },
} satisfies Meta<typeof CertificateViewContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', {
        level: 1,
        name: 'Certificate of participation',
      }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('link', { name: 'Download certificate' }),
    ).toBeInTheDocument();
  },
};

export const WithoutFile: Story = {
  args: { content: { ...STORY_CERTIFICATE, file: null, file_hash: null } },
};
