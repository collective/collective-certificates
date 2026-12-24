import { mkdirSync } from 'fs';
import path from 'path';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { CERTIFICATE_PATH, TEMPLATE_PATH, UNKNOWN_UID } from './support/config';
import { cloneTemplate, deleteItem, uidOf } from './support/backend';
import { loginAs } from './support/auth';
import { openPage } from './support/navigation';

/**
 * The screenshots of the documentation, of the Volto frontend. Run by
 * `make docs-screenshots` at the repository root, with the demo backend and
 * the Volto server running, and `CAPTURE_SCREENSHOTS=1` set. The files go to
 * `docs/docs/_static/screenshots/volto`, one per component, under the names
 * the pages of the documentation reference. Without the variable the test
 * is skipped, so the acceptance run does not write files.
 */
const OUTPUT = path.resolve(__dirname, '../../../docs/docs/_static/screenshots/volto');

test.describe('Documentation screenshots, Volto', () => {
  test.skip(!process.env.CAPTURE_SCREENSHOTS, 'Set CAPTURE_SCREENSHOTS=1 to capture the documentation screenshots');

  let copy: string;
  let uid: string;

  test.beforeAll(async () => {
    mkdirSync(OUTPUT, { recursive: true });
    uid = await uidOf(CERTIFICATE_PATH);
    copy = await cloneTemplate(TEMPLATE_PATH, 'docs');
  });

  test.afterAll(async () => {
    if (copy) await deleteItem(copy);
  });

  test.beforeEach(async ({ context }) => {
    await loginAs(context);
  });

  test.use({ viewport: { width: 1280, height: 900 } });

  async function shot(page: Page, name: string, target: Page | Locator = page) {
    await target.screenshot({ path: path.join(OUTPUT, `${name}.png`), animations: 'disabled' });
  }

  test('certificate view', async ({ page }) => {
    await openPage(page, CERTIFICATE_PATH);
    await expect(page.getByRole('heading', { name: 'Star Trek: Picard — Jean-Luc Picard' })).toBeVisible();
    await shot(page, 'certificate-view');
  });

  test('template view', async ({ page }) => {
    await openPage(page, TEMPLATE_PATH);
    await expect(page.getByRole('heading', { name: 'Starfleet Academy Certificate' })).toBeVisible();
    await shot(page, 'template-view');
  });

  test('verification page, valid certificate', async ({ page }) => {
    await openPage(page, `/verify/${uid}`);
    await expect(page.getByRole('heading', { name: 'This certificate is valid' })).toBeVisible();
    await shot(page, 'verify-valid');
  });

  test('verification page, unknown certificate', async ({ page }) => {
    await openPage(page, `/verify/${UNKNOWN_UID}`);
    await expect(page.getByText('No certificate with this ID was found.', { exact: true })).toBeVisible();
    await shot(page, 'verify-unknown');
  });

  test('blueprint widget and designer', async ({ page }) => {
    await openPage(page, `${copy}/edit`);
    await expect(page.getByText('9 elements', { exact: true })).toBeVisible();
    const widget = page.locator('.certificate-blueprint').first();
    await shot(page, 'blueprint-widget', widget);

    await page.getByRole('button', { name: 'Open designer' }).click();
    const designer = page.getByRole('dialog', { name: 'Certificate designer' });
    await expect(designer).toBeVisible();
    await page.waitForTimeout(500);
    await shot(page, 'designer', page.locator('.certificate-stage').first());
  });

  test('sample data widget and dialog', async ({ page }) => {
    await openPage(page, `${copy}/edit`);
    const widget = page.getByRole('button', { name: 'Edit sample data' });
    await expect(widget).toBeVisible();
    await shot(page, 'sample-data-widget', widget.locator('xpath=ancestor::*[contains(@class, "field")][1]'));

    await widget.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(500);
    await shot(page, 'sample-data-dialog', dialog);
  });
});
