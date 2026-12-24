import type { Meta, StoryObj } from '@storybook/react-vite';
import TemplatePreview from './TemplatePreview';
import { expect, within } from '../../.storybook/test';
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';
import {
  STORY_BLUEPRINT,
  STORY_DATA,
  STORY_BACKGROUND,
} from '../../.storybook/fixtures';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const meta = {
  title: 'Certificates/TemplatePreview',
  component: TemplatePreview,
  parameters: { layout: 'padded' },
  args: {
    blueprint: STORY_BLUEPRINT,
    assets: { background: STORY_BACKGROUND },
    data: STORY_DATA,
    dateFormat: '%d/%m/%Y',
    months: MONTHS,
  },
} satisfies Meta<typeof TemplatePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const preview = canvas.getByTestId('certificate-template-preview');
    await expect(preview.querySelector('svg')).not.toBeNull();
  },
};

export const BrokenBlueprint: Story = {
  args: {
    blueprint: {
      ...STORY_BLUEPRINT,
      elements: [
        {
          ...STORY_BLUEPRINT.elements[0],
          id: 'broken',
          type: 'unknown',
        } as unknown as Blueprint['elements'][number],
      ],
    },
  },
};
