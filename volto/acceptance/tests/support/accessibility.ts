import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** The WCAG levels the acceptance tests check: A and AA, WCAG 2.0 and 2.1. */
export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * Elements of Volto's own core that the check leaves out. They are not this
 * project's code, so each one is listed in the project's notes to be raised
 * upstream:
 *
 * - `.label-file-widget-input`, `.file-widget-dropzone`: the file widget of
 *   the core's edit forms, `color-contrast` and `label-content-name-mismatch`.
 * - `a[aria-label="login"]`: the login link of the core's header,
 *   `label-content-name-mismatch`.
 */
export const VOLTO_CORE_EXCLUSIONS = [
  '.label-file-widget-input',
  '.file-widget-dropzone',
  'a[aria-label="login"]',
];

/** The options of an accessibility check. */
export interface AccessibilityOptions {
  /** A CSS selector to check instead of the whole page. */
  scope?: string;
  /** CSS selectors to leave out of the check. */
  exclude?: string[];
}

/**
 * Asserts that the page has no accessibility violation of the WCAG levels
 * in `WCAG_TAGS`, as axe-core finds them in the page as it is now. A failure
 * names each rule with the first selectors it found.
 *
 * @param page - the page to check
 * @param options - a scope, or the options above
 */
export async function expectNoAccessibilityViolations(
  page: Page,
  options: string | AccessibilityOptions = {},
): Promise<void> {
  const { scope, exclude = [] } = typeof options === 'string' ? { scope: options } : options;
  // A dialog or a menu fades in: a colour read in the middle of the fade is
  // a blend with the page behind it, not the colour the user sees. Wait for
  // the finite animations to end (the endless spinners do not count).
  await page.waitForFunction(
    () =>
      document
        .getAnimations()
        .every(
          (animation) =>
            animation.playState !== 'running' ||
            (animation.effect?.getTiming().iterations ?? 1) === Infinity,
        ),
    undefined,
    { timeout: 10_000 },
  );
  let builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  if (scope) builder = builder.include(scope);
  for (const selector of exclude) builder = builder.exclude(selector);
  const results = await builder.analyze();
  const violations = results.violations.map((violation) => {
    const nodes = violation.nodes
      .slice(0, 5)
      .map((node) => node.target.join(' '))
      .join(' | ');
    return `${violation.id} (${violation.impact}): ${violation.nodes.length} node(s) ${nodes}`;
  });
  expect(violations, 'axe violations').toEqual([]);
}
