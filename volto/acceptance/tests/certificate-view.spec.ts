import { expect, test } from '@playwright/test';
import { CERTIFICATE_PATH } from './support/config';
import { uidOf } from './support/backend';
import { loginAs } from './support/auth';
import { expectNoAccessibilityViolations, VOLTO_CORE_EXCLUSIONS } from './support/accessibility';
import { openPage } from './support/navigation';

/**
 * The view of an issued certificate, for the person it was issued to. It
 * reads the demo certificate, which the tests never change.
 */
test.describe('Certificate view', () => {
  let uid: string;

  test.beforeAll(async () => {
    uid = await uidOf(CERTIFICATE_PATH);
  });

  test.beforeEach(async ({ context }) => {
    await loginAs(context);
  });

  test('shows the holder, the event, the verification link and the download link', async ({ page }) => {
    await openPage(page, CERTIFICATE_PATH);

    await expect(page.getByRole('heading', { name: 'Star Trek: Picard — Jean-Luc Picard' })).toBeVisible();
    await expect(page.getByText('Issued on', { exact: false })).toBeVisible();
    // The holder and the event are printed on the certificate, in the details.
    await expect(page.getByRole('cell', { name: 'Jean-Luc Picard', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Star Trek: Picard', exact: true })).toBeVisible();

    const verification = page.getByRole('link', { name: 'Check that this certificate is valid' });
    await expect(verification).toHaveAttribute('href', `/verify/${uid}`);

    const download = page.getByRole('link', { name: 'Download certificate' });
    await expect(download).toHaveAttribute('href', `${CERTIFICATE_PATH}/@@download/file`);
    await expect(download).toHaveAttribute('download', /.+/);
  });

  test('the download link serves the issued PDF', async ({ page }) => {
    await openPage(page, CERTIFICATE_PATH);
    const href = await page.getByRole('link', { name: 'Download certificate' }).getAttribute('href');
    const response = await page.request.get(href as string);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
  });

  test('has no accessibility violations', async ({ page }) => {
    await openPage(page, CERTIFICATE_PATH);
    await expect(page.getByRole('heading', { name: 'Star Trek: Picard — Jean-Luc Picard' })).toBeVisible();
    await expectNoAccessibilityViolations(page, { exclude: VOLTO_CORE_EXCLUSIONS });
  });
});
