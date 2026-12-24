import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { TEMPLATE_PATH } from './support/config';
import { loginAs } from './support/auth';
import { expectNoAccessibilityViolations, VOLTO_CORE_EXCLUSIONS } from './support/accessibility';
import { openPage } from './support/navigation';

/**
 * The view of a certificate template, for a Manager: the title, the
 * sample certificate, the images, the edit action and the CSV tools. It
 * reads the demo template, which the tests never change.
 */
test.describe('Certificate template view', () => {
  test.beforeEach(async ({ context }) => {
    await loginAs(context);
  });

  test('shows the title, the sample certificate and the actions of a Manager', async ({ page }) => {
    await openPage(page, TEMPLATE_PATH);

    await expect(page.getByRole('heading', { name: 'Starfleet Academy Certificate' })).toBeVisible();
    await expect(page.getByText('Certificate of attendance for a Starfleet Academy course.')).toBeVisible();
    await expect(page.getByText('The certificate drawn with the sample data.')).toBeVisible();

    // The CSV tools are for the users who can edit the template.
    // Volto's CSV section has no accessible name: it is found by its class.
    const csvTools = page.locator('.certificate-template-csv');
    await expect(csvTools.getByRole('button', { name: 'Download CSV template' })).toBeVisible();
    await expect(csvTools.getByRole('button', { name: 'Create certificates from CSV' })).toBeVisible();
    // The toolbar of a Manager offers the edit action of the template.
    await expect(page.locator(`a[href="${TEMPLATE_PATH}/edit"]`)).toHaveCount(1);
  });

  test('lists the images of the template', async ({ page }) => {
    await openPage(page, TEMPLATE_PATH);
    await expect(page.getByRole('heading', { name: 'Images' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Signature/ })).toHaveAttribute(
      'href',
      `${TEMPLATE_PATH}/signature`,
    );
  });

  test('downloads the CSV template of the certificates', async ({ page }) => {
    await openPage(page, TEMPLATE_PATH);

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download CSV template' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('starfleet-academy-certificate.csv');
    const path = await download.path();
    const csv = (await readFile(path as string, 'utf8')).replace(/^\uFEFF/, '');
    // The header names the columns of the template: one per field.
    expect(csv.split(/\r?\n/)[0]).toBe(
      'parent_container,full_name,event_name,event_start_date,event_end_date,responsible_person,total_hours',
    );
  });

  test('has no accessibility violations', async ({ page }) => {
    await openPage(page, TEMPLATE_PATH);
    await expect(page.getByRole('heading', { name: 'Starfleet Academy Certificate' })).toBeVisible();
    await expectNoAccessibilityViolations(page, { exclude: VOLTO_CORE_EXCLUSIONS });
  });
});
