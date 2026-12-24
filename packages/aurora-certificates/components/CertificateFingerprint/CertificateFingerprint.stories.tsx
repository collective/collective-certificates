import type { Meta, StoryObj } from '@storybook/react-vite';
import CertificateFingerprint from './CertificateFingerprint';
import { expect, within } from '../../.storybook/test';

const HASH = '9f2c1d7a4e6b8c03f5a1d2e9b7c4f6a8d0e1b3c5a7f9d2e4b6c8a0f1d3e5b7c9';

const meta = {
  title: 'Certificates/CertificateFingerprint',
  component: CertificateFingerprint,
  parameters: { layout: 'padded' },
  args: { hash: HASH },
} satisfies Meta<typeof CertificateFingerprint>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByTestId('certificate-fingerprint'),
    ).toHaveTextContent(HASH);
  },
};
