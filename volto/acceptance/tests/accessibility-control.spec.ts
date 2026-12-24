import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';

/**
 * The control of the accessibility check: a page with a known violation must
 * fail it. Without this, a check that finds nothing would pass every page.
 */
test('the accessibility check fails on a page with a known violation', async ({ page }) => {
  await page.setContent('<html lang="en"><head><title>Control</title></head><body><main><img src="control.png"></main></body></html>');
  await expect(expectNoAccessibilityViolations(page)).rejects.toThrow('image-alt');
});
