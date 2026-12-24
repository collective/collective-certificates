import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import CertificateFingerprint from './CertificateFingerprint';

const HASH = '9f2c1d7a4e6b8c03f5a1d2e9b7c4f6a8d0e1b3c5a7f9d2e4b6c8a0f1d3e5b7c9';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CertificateFingerprint', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<CertificateFingerprint hash={HASH} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('shows the hash and what to compare it with', () => {
    render(<CertificateFingerprint hash={HASH} />);
    expect(screen.getByTestId('certificate-fingerprint')).toHaveTextContent(
      HASH,
    );
    expect(
      screen.getByText(/has not been changed since it was issued/),
    ).toBeInTheDocument();
  });

  it('copies the hash to the clipboard and says so', async () => {
    const writeText = vi.fn(async (..._args: unknown[]) => undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<CertificateFingerprint hash={HASH} />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Copied' }),
      ).toBeInTheDocument(),
    );
    expect(writeText).toHaveBeenCalledWith(HASH);
  });
});
