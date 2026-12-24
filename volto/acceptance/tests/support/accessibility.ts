import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** The WCAG levels the acceptance tests check: A and AA, WCAG 2.0 and 2.1. */
export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * Asserts that the page has no accessibility violation of the WCAG levels
 * in `WCAG_TAGS`, as axe-core finds them in the page as it is now.
 *
 * @param page - the page to check
 * @param scope - a CSS selector to check instead of the whole page
 */
export async function expectNoAccessibilityViolations(page: Page, scope?: string): Promise<void> {
  let builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  if (scope) builder = builder.include(scope);
  const results = await builder.analyze();
  const violations = results.violations.map(
    (violation) =>
      `${violation.id} (${violation.impact}): ${violation.nodes.length} node(s), ${violation.help}`,
  );
  expect(violations, 'axe violations').toEqual([]);
}
