import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import { CertificateTemplateViewContent } from './CertificateTemplateView';
import { STORY_TEMPLATE, STORY_VOCABULARIES } from '../../.storybook/fixtures';

vi.mock('../../hooks/useCertificateVocabularies', () => ({
  default: () => ({ ...STORY_VOCABULARIES, loaded: true, error: null }),
}));

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CertificateTemplateView', () => {
  it('has no accessibility violations for an editor', async () => {
    const { container } = render(
      <CertificateTemplateViewContent content={STORY_TEMPLATE} />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('draws the template and lists its images with their ids', () => {
    render(<CertificateTemplateViewContent content={STORY_TEMPLATE} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Participation template' }),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('certificate-template-preview').querySelector('svg'),
    ).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Signature' })).toHaveAttribute(
      'href',
      '/news/template/signature',
    );
    expect(screen.getByText('signature')).toBeInTheDocument();
  });

  it('offers the CSV tools only to those who can edit the template', () => {
    const { rerender } = render(
      <CertificateTemplateViewContent content={STORY_TEMPLATE} />,
    );
    expect(
      screen.getByRole('button', { name: 'Download CSV template' }),
    ).toBeInTheDocument();
    rerender(
      <CertificateTemplateViewContent
        content={{
          ...STORY_TEMPLATE,
          '@components': { actions: { object: [] } },
        }}
      />,
    );
    expect(
      screen.queryByRole('button', { name: 'Download CSV template' }),
    ).toBeNull();
  });

  it('says when the template has no design yet', () => {
    render(
      <CertificateTemplateViewContent
        content={{ ...STORY_TEMPLATE, blueprint: null }}
      />,
    );
    expect(
      screen.getByText('This template has no design yet.'),
    ).toBeInTheDocument();
  });

  it('downloads the CSV template of the certificates', async () => {
    const fetchMock = vi.fn(async (..._args: unknown[]) =>
      json({ filename: 'template.csv', csv: 'full_name\n' }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const createObjectURL = vi.fn(() => 'blob:csv');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal(
      'URL',
      Object.assign(URL, { createObjectURL, revokeObjectURL }),
    );
    render(<CertificateTemplateViewContent content={STORY_TEMPLATE} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Download CSV template' }),
    );
    await waitFor(() => expect(createObjectURL).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0][0]).toBe('/@certificate-csv/news/template');
  });

  it('says when the CSV template cannot be downloaded', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (..._args: unknown[]) => json(null, 500)),
    );
    render(<CertificateTemplateViewContent content={STORY_TEMPLATE} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Download CSV template' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The CSV template could not be downloaded.',
    );
  });

  it('creates the certificates of a CSV file and lists them', async () => {
    const fetchMock = vi.fn(async (..._args: unknown[]) =>
      json({
        items: [
          { '@id': '/news/certificates/picard', title: 'Patrick Stewart' },
        ],
        items_total: 1,
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { container } = render(
      <CertificateTemplateViewContent content={STORY_TEMPLATE} />,
    );
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(['full_name\nPatrick Stewart\n'], 'people.csv', {
      type: 'text/csv',
    });
    fireEvent.change(input, { target: { files: [file] } });
    expect(
      await screen.findByText('1 certificate was created.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Patrick Stewart' }),
    ).toHaveAttribute('href', '/news/certificates/picard');
    expect(fetchMock.mock.calls[0][0]).toBe('/@certificate-csv/news/template');
    const init = (
      fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    )[1];
    expect(JSON.parse(String(init.body))).toEqual({
      csv: 'full_name\nPatrick Stewart\n',
    });
  });

  it('lists the problems of a CSV file that was rejected, row by row', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (..._args: unknown[]) =>
        json(
          {
            error: {
              errors: [
                { row: 2, column: 'full_name', message: 'The name is empty.' },
                { row: 3, message: 'Too many columns.' },
                { row: 0, message: 'The file has no rows.' },
              ],
            },
          },
          400,
        ),
      ),
    );
    const { container } = render(
      <CertificateTemplateViewContent content={STORY_TEMPLATE} />,
    );
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [new File(['x'], 'bad.csv')] },
    });
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('No certificates were created.');
    expect(alert).toHaveTextContent('Line 2, full_name: The name is empty.');
    expect(alert).toHaveTextContent('Line 3: Too many columns.');
    expect(alert).toHaveTextContent('The file has no rows.');
    expect((await axe(container)).violations).toEqual([]);
  });
});
