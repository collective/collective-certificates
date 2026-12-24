import type { Meta, StoryObj } from '@storybook/react-vite';
import { createFormStore, FormProvider } from '@plone/helpers';
import { WidgetContextProvider } from '@plone/cmsui/components/Form/WidgetContext';
import { SampleDataWidget } from './SampleDataWidget';
import { expect, fn, within } from '../../../.storybook/test';
import '../../../.storybook/mock-api';
import { STORY_DATA } from '../../../.storybook/fixtures';

type Args = {
  value: Record<string, string> | null;
  onChange: (value: unknown) => void;
};

function FormStory({ value, onChange }: Args) {
  const form = createFormStore<Record<string, unknown>>({
    initialValues: { sample_data: value },
  });
  return (
    <FormProvider form={form}>
      <WidgetContextProvider mode="edit" path="/news/template">
        <div style={{ width: 640 }}>
          <SampleDataWidget
            name="sample_data"
            label="Sample data"
            value={value}
            onChange={onChange}
          />
        </div>
      </WidgetContextProvider>
    </FormProvider>
  );
}

const meta = {
  title: 'Certificates/Widgets/SampleDataWidget',
  render: (args) => <FormStory {...args} />,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The `certificate_sample_data` field of a template: the value of each field the template can print, and a dialog to change them. Computed fields are filled by the system.',
      },
    },
  },
  args: {
    value: { full_name: 'Patrick Stewart', event_name: 'Star Trek: Picard' },
    onChange: fn(),
  },
} satisfies Meta<typeof FormStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('cell', { name: 'Patrick Stewart' }),
    ).toBeInTheDocument();
    await expect(canvas.queryByText('Certificate ID')).toBeNull();
  },
};

export const Editing: Story = {
  args: { value: STORY_DATA },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Edit sample data' }),
    );
    await expect(
      within(document.body).getByRole('textbox', { name: 'Full name' }),
    ).toBeInTheDocument();
  },
};
