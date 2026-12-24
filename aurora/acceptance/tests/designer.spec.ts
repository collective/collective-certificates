import { expect, test, type Page } from '@playwright/test';
import { TEMPLATE_PATH } from './support/config';
import { cloneTemplate, deleteItem, getItem } from './support/backend';
import { loginAs } from './support/auth';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { openPage } from './support/navigation';

/**
 * The blueprint widget of the template edit form, and the designer it
 * opens. The tests work on a throwaway copy of the demo template, and
 * never save the form: the designer's changes are discarded.
 */
test.describe('Blueprint widget and designer', () => {
  let templatePath: string;
  let editPath: string;

  test.beforeAll(async () => {
    templatePath = await cloneTemplate(TEMPLATE_PATH, 'designer');
    editPath = `/@@edit${templatePath}`;
  });

  test.afterAll(async () => {
    if (templatePath) await deleteItem(templatePath);
  });

  test.beforeEach(async ({ context }) => {
    await loginAs(context);
  });

  /** The order of the element identifiers in the designer's list. */
  async function elementOrder(page: Page): Promise<string[]> {
    const labels = await page.locator('.certificate-element-select').allTextContents();
    // Each label is the element type, then the identifier.
    return labels.map((label) => label.trim().split(/\s+/).pop() as string);
  }

  async function openDesigner(page: Page): Promise<void> {
    await openPage(page, editPath);
    await page.getByRole('button', { name: 'Open designer' }).click();
    await expect(page.getByTestId('certificate-designer')).toBeVisible();
  }

  test('the blueprint widget shows the design and opens the designer', async ({ page }) => {
    await openPage(page, editPath);

    await expect(page.getByText('9 elements', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open designer' })).toBeVisible();

    await page.getByRole('button', { name: 'Open designer' }).click();
    const designer = page.getByTestId('certificate-designer');
    await expect(designer).toBeVisible();
    // The stage draws the page, as an SVG.
    await expect(page.getByTestId('certificate-stage').locator('svg').first()).toBeVisible();
    await expect(page.getByText('Selected:', { exact: false })).toHaveCount(0);
    await expect(page.getByText('Nothing selected')).toBeVisible();
  });

  test('selects an element, and the properties panel changes its value', async ({ page }) => {
    await openDesigner(page);

    await page.getByRole('button', { name: 'Text certify' }).click();
    await expect(page.getByText('Selected: certify')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Text certify' })).toHaveAttribute('aria-pressed', 'true');

    const x = page.getByRole('textbox', { name: 'X', exact: true });
    await x.fill('120');
    await x.press('Tab');
    await expect(x).toHaveValue('120');
  });

  test('moves an element up and down with its move buttons', async ({ page }) => {
    await openDesigner(page);

    const before = await elementOrder(page);
    expect(before).toHaveLength(9);
    expect(before[0]).toBe('certify');

    await page.getByRole('button', { name: 'Move certify down' }).click();
    const moved = await elementOrder(page);
    expect(moved[0]).toBe(before[1]);
    expect(moved[1]).toBe('certify');

    await page.getByRole('button', { name: 'Move certify up' }).click();
    expect(await elementOrder(page)).toEqual(before);
  });

  test('drags an element to another place in the list', async ({ page }) => {
    await openDesigner(page);

    const before = await elementOrder(page);
    const target = before[3];
    // The whole row of the element is the drag source: its handle is too small to drag from.
    await page
      .locator('.certificate-element-row[data-element="certify"]')
      .dragTo(page.locator(`.certificate-element-row[data-element="${target}"]`));

    const after = await elementOrder(page);
    expect(after).toHaveLength(9);
    expect([...after].sort()).toEqual([...before].sort());
    expect(after.indexOf('certify')).toBeGreaterThan(before.indexOf('certify'));
  });

  test('discards the changes made in the designer, and leaves the template as it was', async ({ page }) => {
    const saved = JSON.stringify((await getItem<any>(templatePath)).blueprint);
    await openDesigner(page);

    await page.getByRole('button', { name: 'Text certify' }).click();
    const x = page.getByRole('textbox', { name: 'X', exact: true });
    await x.fill('333');
    await x.press('Tab');

    const designer = page.getByTestId('certificate-designer');
    await designer.getByRole('button', { name: 'Cancel', exact: true }).click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: 'Discard' }).click();
    await expect(designer).toHaveCount(0);

    // The form was not saved: the backend still has the blueprint it had.
    expect(JSON.stringify((await getItem<any>(templatePath)).blueprint)).toBe(saved);
  });

  test('has no accessibility violations, in the edit form and in the designer', async ({ page }) => {
    await openPage(page, editPath);
    await expect(page.getByText('9 elements', { exact: true })).toBeVisible();
    // The edit form is the CMS UI's, which the core checks; this scan is the add-on's widget.
    await expectNoAccessibilityViolations(page, { scope: '.certificate-blueprint' });

    await page.getByRole('button', { name: 'Open designer' }).click();
    await expect(page.getByTestId('certificate-designer')).toBeVisible();
    await expectNoAccessibilityViolations(page, { scope: '[data-testid="certificate-designer"]' });
  });
});
