import type { Meta, StoryObj } from '@storybook/react-vite';
import PropertiesPanel from './PropertiesPanel';
import {
  expect,
  fn,
  QUANTA_SELECT_AXE_CONTEXT,
  within,
} from '../../../.storybook/test';
import '../../../.storybook/mock-api';
import {
  STORY_BLUEPRINT,
  STORY_FIELDS,
  STORY_FONTS,
  STORY_KINDS,
  STORY_LEVELS,
} from '../../../.storybook/fixtures';

const meta = {
  title: 'Certificates/Designer/PropertiesPanel',
  component: PropertiesPanel,
  parameters: {
    layout: 'padded',
    a11y: { context: QUANTA_SELECT_AXE_CONTEXT },
  },
  args: {
    element: STORY_BLUEPRINT.elements[1],
    blueprint: STORY_BLUEPRINT,
    fonts: STORY_FONTS,
    fields: STORY_FIELDS,
    kinds: STORY_KINDS,
    errorCorrections: STORY_LEVELS,
    assets: [{ value: 'background', label: 'Background' }],
    onChange: fn(),
    onRename: fn(),
  },
} satisfies Meta<typeof PropertiesPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('textbox', { name: 'Identifier' }),
    ).toHaveValue('name');
    await expect(
      canvas.getByRole('textbox', { name: 'Content' }),
    ).toBeInTheDocument();
  },
};

export const Image: Story = {
  args: {
    element: {
      id: 'signature',
      type: 'image',
      x: 100,
      y: 200,
      width: 300,
      height: 150,
      asset: 'signature',
    },
  },
};

export const QrCode: Story = {
  args: { element: STORY_BLUEPRINT.elements[3] },
};

export const NothingSelected: Story = {
  args: { element: null },
};
