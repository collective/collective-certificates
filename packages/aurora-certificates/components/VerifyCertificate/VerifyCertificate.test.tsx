import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import VerifyCertificate from './VerifyCertificate';
import {
  STORY_VERIFICATION,
  STORY_VOCABULARIES,
} from '../../.storybook/fixtures';

vi.mock('../../hooks/useCertificateVocabularies', () => ({
  default: () => ({ ...STORY_VOCABULARIES, loaded: true, error: null }),
}));

describe('VerifyCertificate', () => {
  it('has no accessibility violations for a valid certificate', async () => {
    const { container } = render(
      <VerifyCertificate verification={STORY_VERIFICATION} />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('says that a valid certificate is valid, with its title, file and details', () => {
    render(<VerifyCertificate verification={STORY_VERIFICATION} />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'This certificate is valid',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Certificate of participation',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Download certificate' }),
    ).toHaveAttribute('href', `/@certificate-file/${STORY_VERIFICATION.uid}`);
    expect(
      screen.getByRole('cell', { name: 'Patrick Stewart' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('certificate-fingerprint')).toHaveTextContent(
      STORY_VERIFICATION.file?.sha256 ?? '',
    );
  });

  it('says that no certificate was found for an unknown ID', async () => {
    const { container } = render(<VerifyCertificate verification={null} />);
    expect((await axe(container)).violations).toEqual([]);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Certificate verification',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'No certificate with this ID was found.',
    );
  });
});
