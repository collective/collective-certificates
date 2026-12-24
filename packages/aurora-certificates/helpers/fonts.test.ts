import { describe, expect, it } from 'vitest';
import { fontFaceCss } from './fonts';

describe('fontFaceCss', () => {
  it('declares each font as a family served by the add-on', () => {
    const css = fontFaceCss(['inter', 'caveat']);
    expect(css).toContain(
      '@font-face { font-family: "inter"; src: url("/@certificate-font/inter");',
    );
    expect(css).toContain('font-family: "caveat"');
    expect(fontFaceCss([])).toBe('');
  });
});
