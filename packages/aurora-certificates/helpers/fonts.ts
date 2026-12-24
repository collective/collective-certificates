import { fontUrl } from './backend';

/**
 * CSS declaring every font token as a family, for the designer's page.
 *
 * @param tokens Font tokens.
 * @returns One `@font-face` rule per token, served by this add-on's route.
 */
export function fontFaceCss(tokens: readonly string[]): string {
  return tokens
    .map(
      (token) =>
        `@font-face { font-family: "${token}"; ` +
        `src: url("${fontUrl(token)}"); font-display: block; }`,
    )
    .join('\n');
}
