import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import PreviewPane from './PreviewPane';

describe('PreviewPane', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<PreviewPane templatePath="/news/template" />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('shows the server rendering of the saved template', () => {
    render(<PreviewPane templatePath="/news/template" version="2" />);
    expect(screen.getByRole('img', { name: 'Server preview' })).toHaveAttribute(
      'src',
      '/@certificate-preview/news/template?format=png&v=2',
    );
    expect(screen.getByText(/rendered by the server/)).toBeInTheDocument();
  });

  it('asks to save first when the template is new', () => {
    render(<PreviewPane templatePath={null} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(
      screen.getByText('Save the template to see the server preview.'),
    ).toBeInTheDocument();
  });
});
