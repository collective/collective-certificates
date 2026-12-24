import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import CertificateView from './CertificateView';
import {
  STORY_CERTIFICATE,
  STORY_TEMPLATE,
  STORY_VOCABULARIES,
} from '../../.storybook/fixtures';

const loaderData = vi.hoisted(() => ({ value: undefined as unknown }));

vi.mock('react-router', () => ({
  useRouteLoaderData: vi.fn(() => loaderData.value),
}));

vi.mock('../../hooks/useCertificateVocabularies', () => ({
  default: () => ({ ...STORY_VOCABULARIES, loaded: true, error: null }),
}));

describe('CertificateView (route)', () => {
  it('shows the certificate of the root route data', () => {
    loaderData.value = {
      content: { ...STORY_CERTIFICATE, '@type': 'Certificate' },
    };
    render(<CertificateView />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Certificate of participation',
      }),
    ).toBeInTheDocument();
  });

  it('renders nothing for another content type', () => {
    loaderData.value = {
      content: { ...STORY_TEMPLATE, '@type': 'CertificateTemplate' },
    };
    const { container } = render(<CertificateView />);
    expect(container).toBeEmptyDOMElement();
  });
});
