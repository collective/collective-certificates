import type { Meta, StoryObj } from '@storybook/react-vite';
import MoveableLayer from './MoveableLayer';
import { fn } from '../../../.storybook/test';
import { STORY_BLUEPRINT } from '../../../.storybook/fixtures';

const title = STORY_BLUEPRINT.elements[0];

const meta = {
  title: 'Certificates/Designer/MoveableLayer',
  component: MoveableLayer,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'The handles of the selected element: drag it, and resize an image or a QR code. Positions snap to the page and to the other elements.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div
        style={{
          position: 'relative',
          width: 1754 * 0.25,
          height: 1240 * 0.25,
          background: '#fff',
        }}
      >
        <Story />
      </div>
    ),
  ],
  args: {
    element: title,
    box: { x: title.x, y: title.y, width: 0, height: 0 },
    zoom: 0.25,
    blueprint: STORY_BLUEPRINT,
    snapTolerance: 10,
    onMove: fn(),
    onResize: fn(),
    onGuides: fn(),
  },
} satisfies Meta<typeof MoveableLayer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {};

export const QrCode: Story = {
  args: {
    element: STORY_BLUEPRINT.elements[3],
    box: { x: 1450, y: 920, width: 240, height: 240 },
  },
};
