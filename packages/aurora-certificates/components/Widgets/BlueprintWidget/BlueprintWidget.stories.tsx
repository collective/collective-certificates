import type { Meta, StoryObj } from '@storybook/react-vite';
import { createFormStore, FormProvider } from '@plone/helpers';
import { WidgetContextProvider } from '@plone/cmsui/components/Form/WidgetContext';
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';
import { BlueprintWidget } from './BlueprintWidget';
import { expect, fn, within } from '../../../.storybook/test';
import '../../../.storybook/mock-api';
import {
  STORY_BACKGROUND,
  STORY_BLUEPRINT,
  STORY_DATA,
} from '../../../.storybook/fixtures';

type Args = {
  value: Blueprint | string | null;
  background: string | null;
  onChange: (value: unknown) => void;
};

/**
 * The template's edit form: the background and the sample data the designer
 * reads, next to the blueprint field.
 */
function FormStory({ value, background, onChange }: Args) {
  const form = createFormStore<Record<string, unknown>>({
    initialValues: {
      background: background
        ? { download: background, width: 1754, height: 1240 }
        : null,
      sample_data: STORY_DATA,
      date_format: null,
      blueprint: value,
    },
  });
  return (
    <FormProvider form={form}>
      <WidgetContextProvider mode="edit" path="/news/template">
        <div style={{ width: 640 }}>
          <BlueprintWidget
            name="blueprint"
            label="Design"
            value={value}
            onChange={onChange}
          />
        </div>
      </WidgetContextProvider>
    </FormProvider>
  );
}

const meta = {
  title: 'Certificates/Widgets/BlueprintWidget',
  render: (args) => <FormStory {...args} />,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The `certificate_blueprint` field of a template: a preview of its design, and the button that opens the designer, which saves the design once the server accepts it.',
      },
    },
  },
  args: {
    value: STORY_BLUEPRINT,
    background: STORY_BACKGROUND,
    onChange: fn(),
  },
} satisfies Meta<typeof FormStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithBackground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: 'Open designer' }),
    ).toBeEnabled();
    await expect(canvas.getByText('4 elements')).toBeInTheDocument();
  },
};

export const WithoutBackground: Story = {
  args: { background: null, value: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: 'Open designer' }),
    ).toBeDisabled();
    await expect(
      canvas.getByText('Upload a background first.'),
    ).toBeInTheDocument();
  },
};
