import type { Meta, StoryObj } from '@storybook/react-vite';
import { CertificateTemplateViewContent } from './CertificateTemplateView';
import { expect, within } from '../../.storybook/test';
import '../../.storybook/mock-api';
import { STORY_TEMPLATE } from '../../.storybook/fixtures';

const meta = {
  title: 'Certificates/CertificateTemplateView',
  component: CertificateTemplateViewContent,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The view of a certificate template: the certificate drawn with the sample data, the images of its design and, for those who can edit it, the CSV tools that issue certificates in bulk.',
      },
    },
  },
  args: { content: STORY_TEMPLATE },
} satisfies Meta<typeof CertificateTemplateViewContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editable: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: 'Download CSV template' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Create certificates from CSV' }),
    ).toBeInTheDocument();
  },
};

export const ReadOnly: Story = {
  args: {
    content: { ...STORY_TEMPLATE, '@components': { actions: { object: [] } } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByRole('button', { name: 'Download CSV template' }),
    ).toBeNull();
  },
};

export const WithoutDesign: Story = {
  args: { content: { ...STORY_TEMPLATE, blueprint: null, items: [] } },
};
