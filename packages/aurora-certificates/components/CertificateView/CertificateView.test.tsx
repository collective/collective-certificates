import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { CertificateViewContent } from './CertificateView';
import {
  STORY_CERTIFICATE,
  STORY_VOCABULARIES,
} from '../../.storybook/fixtures';

vi.mock('../../hooks/useCertificateVocabularies', () => ({
  default: () => ({ ...STORY_VOCABULARIES, loaded: true, error: null }),
}));

describe('CertificateView', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <CertificateViewContent content={STORY_CERTIFICATE} />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('shows the title, the download, the check link, the values and the fingerprint', () => {
    render(<CertificateViewContent content={STORY_CERTIFICATE} />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Certificate of participation',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Download certificate' }),
    ).toHaveAttribute('href', STORY_CERTIFICATE.file?.download);
    expect(
      screen.getByRole('link', {
        name: 'Check that this certificate is valid',
      }),
    ).toHaveAttribute('href', `/verify/${STORY_CERTIFICATE.UID}`);
    expect(
      screen.getByRole('cell', { name: 'Patrick Stewart' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('certificate-fingerprint')).toHaveTextContent(
      STORY_CERTIFICATE.file_hash ?? '',
    );
  });

  it('leaves out the download when the certificate has no file', () => {
    render(
      <CertificateViewContent
        content={{ ...STORY_CERTIFICATE, file: null, file_hash: null }}
      />,
    );
    expect(
      screen.queryByRole('link', { name: 'Download certificate' }),
    ).toBeNull();
    expect(
      screen.getByText('The file of this certificate is not available.'),
    ).toBeInTheDocument();
  });
});
