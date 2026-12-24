import type { Meta, StoryObj } from '@storybook/react-vite';
import Stage from './Stage';
import { expect, fn, within } from '../../../.storybook/test';
import {
  STORY_BACKGROUND,
  STORY_BLUEPRINT,
  STORY_DATA,
} from '../../../.storybook/fixtures';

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
  title: 'Certificates/Designer/Stage',
  component: Stage,
  parameters: { layout: 'padded' },
  args: {
    blueprint: STORY_BLUEPRINT,
    assets: { background: STORY_BACKGROUND },
    data: STORY_DATA,
    showSample: true,
    dateFormat: '%d/%m/%Y',
    months: MONTHS,
    zoom: 0.25,
    selection: null,
    guides: null,
    onSelect: fn(),
  },
} satisfies Meta<typeof Stage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, userEvent }) => {
    const canvas = within(canvasElement);
    await expect(
      canvasElement.querySelector('[data-element="title"]'),
    ).not.toBeNull();
    await userEvent.click(
      canvasElement.querySelector('[data-element="title"]') as Element,
    );
    await expect(args.onSelect).toHaveBeenCalledWith('title');
    await expect(canvas.getByTestId('certificate-stage')).toBeInTheDocument();
  },
};

export const Guides: Story = {
  args: { selection: 'title', guides: { vertical: [877], horizontal: [260] } },
};

export const WithoutSample: Story = {
  args: { showSample: false },
};
