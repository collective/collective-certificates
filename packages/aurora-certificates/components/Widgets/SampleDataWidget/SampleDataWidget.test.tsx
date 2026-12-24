import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FormEvent } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { axe } from 'jest-axe';
import { createFormStore, FormProvider } from '@plone/helpers';
import { WidgetContextProvider } from '@plone/cmsui/components/Form/WidgetContext';
import { SampleDataWidget, sampleValues } from './SampleDataWidget';
import { resetVocabularies } from '../../../hooks/useCertificateVocabularies';
import { STORY_VOCABULARIES } from '../../../.storybook/fixtures';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json' },
  });

function renderWidget(
  onChange = vi.fn(),
  value: Record<string, string> | null = { full_name: 'Patrick Stewart' },
) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (..._args: unknown[]) => json(STORY_VOCABULARIES)),
  );
  const form = createFormStore<Record<string, unknown>>({
    initialValues: { sample_data: value },
  });
  render(
    <FormProvider form={form}>
      <WidgetContextProvider mode="edit" path="/news/template">
        <SampleDataWidget
          name="sample_data"
          label="Sample data"
          value={value}
          onChange={onChange}
        />
      </WidgetContextProvider>
    </FormProvider>,
  );
  return onChange;
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetVocabularies();
});

describe('SampleDataWidget', () => {
  it('has no accessibility violations', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (..._args: unknown[]) => json(STORY_VOCABULARIES)),
    );
    const { container } = render(
      <FormProvider
        form={createFormStore<Record<string, unknown>>({ initialValues: {} })}
      >
        <WidgetContextProvider mode="edit" path="/news/template">
          <SampleDataWidget
            name="sample_data"
            label="Sample data"
            value={{ full_name: 'Patrick Stewart' }}
            onChange={vi.fn()}
          />
        </WidgetContextProvider>
      </FormProvider>,
    );
    await screen.findByRole('cell', { name: 'Patrick Stewart' });
    expect((await axe(container)).violations).toEqual([]);
  });

  it('shows the value of each printed field, and says which are not set', async () => {
    renderWidget();
    expect(
      await screen.findByRole('cell', { name: 'Patrick Stewart' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('Not set: the preview prints the field name').length,
    ).toBeGreaterThan(0);
    // Computed fields are filled by the system.
    expect(screen.queryByText('Certificate ID')).toBeNull();
  });

  it('saves the values of the dialog, leaving out the empty ones', async () => {
    const onChange = renderWidget(vi.fn(), { full_name: 'Patrick Stewart' });
    fireEvent.click(
      await screen.findByRole('button', { name: 'Edit sample data' }),
    );
    const dialog = await screen.findByRole('dialog', {
      name: 'Edit sample data',
    });
    const name = within(dialog).getByRole('textbox', { name: 'Full name' });
    fireEvent.change(name, { target: { value: 'Jean-Luc Picard' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledWith({ full_name: 'Jean-Luc Picard' });
  });

  it('keeps the dialog from submitting the content form around it', async () => {
    const outer = vi.fn((event: FormEvent<HTMLFormElement>) =>
      event.preventDefault(),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async (..._args: unknown[]) => json(STORY_VOCABULARIES)),
    );
    render(
      <form onSubmit={outer}>
        <FormProvider
          form={createFormStore<Record<string, unknown>>({ initialValues: {} })}
        >
          <WidgetContextProvider mode="edit" path="/news/template">
            <SampleDataWidget
              name="sample_data"
              label="Sample data"
              value={null}
              onChange={vi.fn()}
            />
          </WidgetContextProvider>
        </FormProvider>
      </form>,
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Edit sample data' }),
    );
    const dialog = await screen.findByRole('dialog', {
      name: 'Edit sample data',
    });
    fireEvent.submit(within(dialog).getByRole('form', { name: 'Sample data' }));
    expect(outer).not.toHaveBeenCalled();
  });

  it('keeps only the strings the fields hold', () => {
    expect(
      sampleValues(
        {
          full_name: 'A',
          event_start_date: '2026-05-26',
          total_hours: '',
          other: 'x',
          nothing: undefined,
        },
        [
          { token: 'full_name', title: 'Full name' },
          { token: 'event_start_date', title: 'Start' },
          { token: 'total_hours', title: 'Hours' },
        ],
      ),
    ).toEqual({ full_name: 'A', event_start_date: '2026-05-26' });
  });
});
