import { expect, test } from '@playwright/test';
import { CERTIFICATE_PATH, UNKNOWN_UID } from './support/config';
import { getItem } from './support/backend';
import { expectNoAccessibilityViolations, VOLTO_CORE_EXCLUSIONS } from './support/accessibility';
import { openPage } from './support/navigation';

/**
 * The verification page, `/verify/<uid>`: the page the QR code of a
 * certificate opens. It is public, so the tests run without logging in.
 * It reads the demo certificate, which the tests never change.
 */
test.describe('Verification page', () => {
  let uid: string;
  let fingerprint: string;

  test.beforeAll(async () => {
    const certificate = await getItem<{ UID: string; file_hash: string }>(CERTIFICATE_PATH);
    uid = certificate.UID;
    fingerprint = certificate.file_hash;
  });

  test('confirms a valid certificate with its name and its fingerprint', async ({ page }) => {
    await openPage(page, `/verify/${uid}`);

    await expect(page.getByRole('heading', { name: 'This certificate is valid' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Jean-Luc Picard', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Star Trek: Picard', exact: true })).toBeVisible();
    // Volto's fingerprint has no test id: it is the code of the fingerprint section.
    await expect(page.locator('.certificate-fingerprint code')).toHaveText(fingerprint);
    await expect(page.getByRole('link', { name: 'Download certificate' })).toHaveAttribute(
      'href',
      `/++api++/@@certificate-file/${uid}`,
    );
  });

  test('says that an unknown certificate was not found', async ({ page }) => {
    await openPage(page, `/verify/${UNKNOWN_UID}`);

    await expect(page.getByText('No certificate with this ID was found.', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'This certificate is valid' })).toHaveCount(0);
  });

  test('has no accessibility violations, for a valid and for an unknown certificate', async ({ page }) => {
    await openPage(page, `/verify/${uid}`);
    await expect(page.getByRole('heading', { name: 'This certificate is valid' })).toBeVisible();
    await expectNoAccessibilityViolations(page, { exclude: VOLTO_CORE_EXCLUSIONS });

    await openPage(page, `/verify/${UNKNOWN_UID}`);
    await expect(page.getByText('No certificate with this ID was found.', { exact: true })).toBeVisible();
    await expectNoAccessibilityViolations(page, { exclude: VOLTO_CORE_EXCLUSIONS });
  });
});
