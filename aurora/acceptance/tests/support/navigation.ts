import type { Page } from '@playwright/test';

/**
 * Opens a page and waits until the app has hydrated: the frontends render
 * on the server, and a click made before the scripts run does nothing.
 *
 * @param page - the page to navigate
 * @param url - the URL or path to open
 */
export async function openPage(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForLoadState('networkidle');
}
