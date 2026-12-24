import type { Meta, StoryObj } from '@storybook/react-vite';
import Designer from './Designer';
import {
  expect,
  fn,
  QUANTA_SELECT_AXE_CONTEXT,
  within,
} from '../../.storybook/test';
import {
  STORY_BACKGROUND,
  STORY_BLUEPRINT,
  STORY_DATA,
  STORY_FIELDS,
  STORY_FONTS,
  STORY_IMAGES,
  STORY_KINDS,
  STORY_LEVELS,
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
  title: 'Certificates/Designer/Designer',
  component: Designer,
  parameters: {
    layout: 'fullscreen',
    a11y: { context: QUANTA_SELECT_AXE_CONTEXT },
    docs: {
      description: {
        component:
          'The full-screen editor of a template: the elements, the page drawn with the server SVG, the properties of the selected element and the server preview. Changes are undoable; Apply checks them with the server.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ height: 800 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    blueprint: STORY_BLUEPRINT,
    templatePath: '/news/template',
    assets: {
      background: { url: STORY_BACKGROUND, width: 1754, height: 1240 },
      images: STORY_IMAGES,
    },
    fonts: STORY_FONTS,
    fields: STORY_FIELDS,
    fieldKinds: STORY_KINDS,
    errorCorrections: STORY_LEVELS,
    data: STORY_DATA,
    dateFormat: '%d/%m/%Y',
    months: MONTHS,
    onApply: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof Designer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    // The element list renders after the first paint: wait for it.
    await userEvent.click(
      await canvas.findByRole('button', { name: /Text name/ }),
    );
    await expect(
      await canvas.findByRole('heading', { name: 'Properties — Text' }),
    ).toBeInTheDocument();
  },
};

export const Problems: Story = {
  args: {
    blueprint: {
      ...STORY_BLUEPRINT,
      elements: [{ ...STORY_BLUEPRINT.elements[0], x: 5000 }],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'does not fit on the page',
    );
  },
};
