import { describe, expect, it } from 'vitest';
import type { Blueprint } from '@plone-collective/certificates/blueprint/model';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import TemplatePreview from './TemplatePreview';
import {
  STORY_BACKGROUND,
  STORY_BLUEPRINT,
  STORY_DATA,
} from '../../.storybook/fixtures';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const props = {
  blueprint: STORY_BLUEPRINT,
  assets: { background: STORY_BACKGROUND },
  data: STORY_DATA,
  dateFormat: '%d/%m/%Y',
  months: MONTHS,
};

describe('TemplatePreview', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<TemplatePreview {...props} />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('draws the page with the server SVG, keeping its aspect ratio', () => {
    render(<TemplatePreview {...props} />);
    const preview = screen.getByTestId('certificate-template-preview');
    expect(preview.querySelector('svg')).not.toBeNull();
    expect(preview.style.aspectRatio).toBe('1754 / 1240');
    // The elements' ids become data attributes, which cannot clash with the page's.
    expect(preview.querySelector('[data-element="title"]')).not.toBeNull();
    expect(preview.querySelector('[id="title"]')).toBeNull();
  });

  it('tells the user when the blueprint cannot be drawn', () => {
    render(
      <TemplatePreview
        {...props}
        blueprint={{
          ...STORY_BLUEPRINT,
          elements: [
            {
              ...STORY_BLUEPRINT.elements[0],
              type: 'unknown',
            } as unknown as Blueprint['elements'][number],
          ],
        }}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      /The preview cannot be drawn/,
    );
  });
});
