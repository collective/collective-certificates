import { describe, expect, it } from 'vitest';
import { formatDate, formatNumber } from './format';

describe('formatDate', () => {
  it('formats a date in the language', () => {
    expect(
      formatDate('2026-06-10T12:00:00+00:00', 'en', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      }),
    ).toBe('June 10, 2026');
  });

  it('shows an unparsable value as it is', () => {
    expect(formatDate('not a date', 'en', { year: 'numeric' })).toBe(
      'not a date',
    );
  });

  it('falls back to English for a language the browser does not know', () => {
    expect(
      formatDate('2026-06-10', 'not_a_locale!!', {
        year: 'numeric',
        timeZone: 'UTC',
      }),
    ).toBe('2026');
  });
});

describe('formatNumber', () => {
  it('formats a number, and falls back to English for an unknown language', () => {
    expect(formatNumber(1234.5, 'en', { maximumFractionDigits: 1 })).toBe(
      '1,234.5',
    );
    expect(
      formatNumber(2, 'not_a_locale!!', { maximumFractionDigits: 0 }),
    ).toBe('2');
  });
});
