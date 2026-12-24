import type { Meta, StoryObj } from '@storybook/react-vite';
import FieldPicker from './FieldPicker';
import {
  expect,
  fn,
  QUANTA_SELECT_AXE_CONTEXT,
  within,
} from '../../../.storybook/test';
import { STORY_FIELDS, STORY_KINDS } from '../../../.storybook/fixtures';

const meta = {
  title: 'Certificates/Designer/FieldPicker',
  component: FieldPicker,
  parameters: {
    layout: 'padded',
    a11y: { context: QUANTA_SELECT_AXE_CONTEXT },
  },
  args: {
    id: 'field-picker',
    fields: STORY_FIELDS,
    kinds: STORY_KINDS,
    onInsert: fn(),
  },
} satisfies Meta<typeof FieldPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /Insert field/ }),
    ).toBeInTheDocument();
  },
};

export const Empty: Story = {
  args: { fields: [] },
};
