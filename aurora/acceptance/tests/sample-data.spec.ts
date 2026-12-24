import { expect, test } from '@playwright/test';
import { TEMPLATE_PATH } from './support/config';
import { cloneTemplate, deleteItem, getItem } from './support/backend';
import { loginAs } from './support/auth';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { openPage } from './support/navigation';

/**
 * The sample data widget of the template edit form: the values the
 * designer and the preview draw with. The tests fill a value in the form,
 * and never save it: the backend keeps the values it had.
 */
test.describe('Sample data widget', () => {
  let templatePath: string;
  let editPath: string;

  test.beforeAll(async () => {
    templatePath = await cloneTemplate(TEMPLATE_PATH, 'sample');
    editPath = `/@@edit${templatePath}`;
  });

  test.afterAll(async () => {
    if (templatePath) await deleteItem(templatePath);
  });

  test.beforeEach(async ({ context }) => {
    await loginAs(context);
  });

  test('keeps a sample value that is typed in the form', async ({ page }) => {
    const saved = JSON.stringify((await getItem<any>(templatePath)).sample_data);
    await openPage(page, editPath);

    const widget = page.getByRole('button', { name: 'Edit sample data' });
    await expect(widget).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Patrick Stewart', exact: true })).toBeVisible();

    await widget.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const fullName = dialog.getByRole('textbox', { name: 'Full name' });
    await fullName.fill('Ada Lovelace');
    await dialog.getByRole('button', { name: 'Apply' }).click();
    await expect(dialog).toHaveCount(0);

    // The widget shows the value, and the form holds it: opening the
    // dialog again starts from the value typed.
    await expect(page.getByRole('cell', { name: 'Ada Lovelace', exact: true })).toBeVisible();
    await widget.click();
    await expect(page.getByRole('dialog').getByRole('textbox', { name: 'Full name' })).toHaveValue(
      'Ada Lovelace',
    );
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

    // Nothing was saved.
    expect(JSON.stringify((await getItem<any>(templatePath)).sample_data)).toBe(saved);
  });

  test('has no accessibility violations, with the sample data dialog open', async ({ page }) => {
    await openPage(page, editPath);
    await page.getByRole('button', { name: 'Edit sample data' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoAccessibilityViolations(page, { scope: '[role="dialog"]' });
  });
});
