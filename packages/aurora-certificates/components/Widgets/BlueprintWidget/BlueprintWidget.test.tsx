import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { axe } from 'jest-axe';
import { createFormStore, FormProvider } from '@plone/helpers';
import { WidgetContextProvider } from '@plone/cmsui/components/Form/WidgetContext';
import { BlueprintWidget } from './BlueprintWidget';
import { resetVocabularies } from '../../../hooks/useCertificateVocabularies';
import {
  STORY_BACKGROUND,
  STORY_BLUEPRINT,
  STORY_DATA,
  STORY_VOCABULARIES,
} from '../../../.storybook/fixtures';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/** Answers the vocabularies, and the server's check of a blueprint. */
function stubServer(valid = true) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.startsWith('/@certificate-vocabularies'))
      return json(STORY_VOCABULARIES);
    if (url.startsWith('/@certificate-blueprint')) {
      return json(
        valid
          ? { valid: true, errors: [] }
          : {
              valid: false,
              errors: [
                {
                  element: 'title',
                  path: '/elements/0',
                  message: 'Server says no.',
                },
              ],
            },
      );
    }
    if (url.startsWith('/@search')) return json({ items: [] });
    return json(null, 404);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderWidget({
  value = STORY_BLUEPRINT,
  background = STORY_BACKGROUND as string | null,
  onChange = vi.fn(),
  mode = 'edit' as 'edit' | 'add',
} = {}) {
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
  const utils = render(
    <FormProvider form={form}>
      <WidgetContextProvider mode={mode} path="/news/template">
        <BlueprintWidget
          name="blueprint"
          label="Design"
          value={value}
          onChange={onChange}
        />
      </WidgetContextProvider>
    </FormProvider>,
  );
  return { ...utils, onChange };
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetVocabularies();
});

describe('BlueprintWidget', () => {
  it('has no accessibility violations', async () => {
    stubServer();
    const { container } = renderWidget();
    expect((await axe(container)).violations).toEqual([]);
  });

  it('previews the design and counts its elements', async () => {
    stubServer();
    renderWidget();
    expect(
      await screen.findByTestId('certificate-template-preview'),
    ).toBeInTheDocument();
    expect(screen.getByText('4 elements')).toBeInTheDocument();
  });

  it('cannot open the designer without a background', () => {
    stubServer();
    renderWidget({ background: null });
    expect(
      screen.getByRole('button', { name: 'Open designer' }),
    ).toBeDisabled();
    expect(screen.getByText('Upload a background first.')).toBeInTheDocument();
  });

  it('opens the designer, and saves the design the server accepts', async () => {
    const fetchMock = stubServer(true);
    const { onChange } = renderWidget();
    fireEvent.click(screen.getByRole('button', { name: 'Open designer' }));
    const designer = await screen.findByRole('dialog', {
      name: 'Certificate designer',
    });
    fireEvent.click(within(designer).getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0][0]).toEqual(STORY_BLUEPRINT);
    const check = fetchMock.mock.calls.find(([url]) =>
      String(url).startsWith('/@certificate-blueprint'),
    );
    expect(check?.[0]).toBe('/@certificate-blueprint/news/template');
  });

  it('keeps the designer open and shows the server problems when it refuses the design', async () => {
    stubServer(false);
    const { onChange } = renderWidget();
    fireEvent.click(screen.getByRole('button', { name: 'Open designer' }));
    const designer = await screen.findByRole('dialog', {
      name: 'Certificate designer',
    });
    fireEvent.click(within(designer).getByRole('button', { name: 'Apply' }));
    expect(
      await within(designer).findByText('Server says no.'),
    ).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('checks the design in the browser while the template is being added', async () => {
    const fetchMock = stubServer(true);
    const { onChange } = renderWidget({ mode: 'add' });
    fireEvent.click(screen.getByRole('button', { name: 'Open designer' }));
    const designer = await screen.findByRole('dialog', {
      name: 'Certificate designer',
    });
    fireEvent.click(within(designer).getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(
      fetchMock.mock.calls.some(([url]) =>
        String(url).startsWith('/@certificate-blueprint'),
      ),
    ).toBe(false);
  });
});
