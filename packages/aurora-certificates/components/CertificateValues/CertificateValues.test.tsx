import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import CertificateValues from './CertificateValues';
import { STORY_VERIFICATION } from '../../.storybook/fixtures';

describe('CertificateValues', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <CertificateValues values={STORY_VERIFICATION.fields} />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('lists the printed values, with dates formatted, and leaves computed fields out', () => {
    const { container } = render(
      <CertificateValues values={STORY_VERIFICATION.fields} />,
    );
    expect(
      screen.getByRole('rowheader', { name: 'Full name' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('cell', { name: 'Patrick Stewart' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('cell', { name: 'May 26, 2026' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Certificate ID')).toBeNull();
    expect(container.querySelectorAll('tbody tr')).toHaveLength(5);
  });

  it('shows nothing when no value is left to show', () => {
    const { container } = render(
      <CertificateValues
        values={[{ token: 'x', title: 'X', kind: 'text', value: '' }]}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
