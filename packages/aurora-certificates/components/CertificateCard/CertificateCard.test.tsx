import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import CertificateCard from './CertificateCard';

const FILE = {
  download: '/news/certificates/picard/@@download/file/certificate.pdf',
  filename: 'certificate.pdf',
  'content-type': 'application/pdf',
  size: 84_321,
};

describe('CertificateCard', () => {
  it('has no accessibility violations with a file', async () => {
    const { container } = render(
      <CertificateCard
        issued="2026-06-10T12:00:00+00:00"
        file={FILE}
        downloadUrl={FILE.download}
      />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('links to the file with its name, and tells its type and size', () => {
    render(
      <CertificateCard
        issued="2026-06-10T12:00:00+00:00"
        file={FILE}
        downloadUrl={FILE.download}
      />,
    );
    const link = screen.getByRole('link', { name: 'Download certificate' });
    expect(link).toHaveAttribute('href', FILE.download);
    expect(link).toHaveAttribute('download', 'certificate.pdf');
    expect(screen.getByText(/PDF file, 82/)).toBeInTheDocument();
    expect(screen.getByText(/Issued on June 10, 2026/)).toBeInTheDocument();
  });

  it('says the file is missing, without a download link', async () => {
    const { container } = render(
      <CertificateCard
        issued="2026-06-10T12:00:00+00:00"
        file={null}
        downloadUrl=""
      />,
    );
    expect((await axe(container)).violations).toEqual([]);
    expect(
      screen.queryByRole('link', { name: 'Download certificate' }),
    ).toBeNull();
    expect(
      screen.getByText('The file of this certificate is not available.'),
    ).toBeInTheDocument();
  });

  it('shows the buttons it is given after the download', () => {
    render(
      <CertificateCard
        issued="2026-06-10T12:00:00+00:00"
        file={FILE}
        downloadUrl={FILE.download}
      >
        <a href="/verify/x">Check it</a>
      </CertificateCard>,
    );
    expect(screen.getByRole('link', { name: 'Check it' })).toBeInTheDocument();
  });
});
