import { expect, test, type Locator, type Page } from '@playwright/test';
import { TEMPLATE_PATH } from './support/config';
import { cloneTemplate, deleteItem, getItem } from './support/backend';
import { loginAs } from './support/auth';
import { expectNoAccessibilityViolations, VOLTO_CORE_EXCLUSIONS } from './support/accessibility';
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
    editPath = `${templatePath}/edit`;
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

  /** Waits for two animation frames: dnd-kit commits the item it passes over in one. */
  async function nextFrames(page: Page): Promise<void> {
    await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  }

  /**
   * Drags a handle onto an element of the list. dnd-kit starts a drag from
   * the pointer moves it makes, one at a time: `dragTo` moves too fast for it.
   */
  async function dragByHandle(page: Page, handle: Locator, target: Locator): Promise<void> {
    const from = await handle.boundingBox();
    const to = await target.boundingBox();
    if (!from || !to) throw new Error('The handle or the target is not on the page.');
    const x = from.x + from.width / 2;
    const startY = from.y + from.height / 2;
    const endY = to.y + to.height / 2;
    await page.mouse.move(x, startY);
    await page.mouse.down();
    for (let step = 1; step <= 15; step += 1) {
      await page.mouse.move(x, startY + ((endY - startY) * step) / 15);
    }
    await page.mouse.up();
  }

  function designerOf(page: Page) {
    return page.getByRole('dialog', { name: 'Certificate designer' });
  }

  async function openDesigner(page: Page): Promise<void> {
    await openPage(page, editPath);
    await page.getByRole('button', { name: 'Open designer' }).click();
    await expect(designerOf(page)).toBeVisible();
  }

  test('the blueprint widget shows the design and opens the designer', async ({ page }) => {
    await openPage(page, editPath);

    await expect(page.getByText('9 elements', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open designer' })).toBeVisible();

    await page.getByRole('button', { name: 'Open designer' }).click();
    const designer = designerOf(page);
    await expect(designer).toBeVisible();
    // The stage draws the page, as an SVG.
    await expect(designer.locator('.certificate-stage-page svg').first()).toBeVisible();
    await expect(designer.getByText('Nothing selected')).toBeVisible();
  });

  test('selects an element, and the properties panel changes its value', async ({ page }) => {
    await openDesigner(page);
    const designer = designerOf(page);

    await designer.getByRole('button', { name: 'Text certify' }).click();
    await expect(designer.getByText('Selected: certify')).toBeVisible();
    await expect(designer.getByRole('button', { name: 'Text certify' })).toHaveAttribute('aria-pressed', 'true');

    const x = designer.getByLabel('X', { exact: true });
    await x.fill('120');
    await x.press('Tab');
    await expect(x).toHaveValue('120');
  });

  test('moves an element in the list with its drag handle, from the keyboard', async ({ page }) => {
    await openDesigner(page);
    const designer = designerOf(page);

    const before = await elementOrder(page);
    expect(before).toHaveLength(9);
    expect(before[0]).toBe('certify');

    // The handle is the activator of the sortable item: Space picks the
    // element up, the arrow keys move it, and Space drops it.
    const handle = designer.getByRole('button', { name: 'Move certify' });
    // dnd-kit moves the items it passes over with a transform: that is the
    // signal to wait for before the next key.
    await handle.focus();
    await page.keyboard.press('Space');
    await expect(designer.locator('li.dragging')).toHaveCount(1);
    await nextFrames(page);
    await page.keyboard.press('ArrowDown');
    await expect(designer.locator('li[data-element="name"]')).toHaveAttribute('style', /transform/);
    await nextFrames(page);
    await page.keyboard.press('Space');
    // The list is reordered when the drop lands, a moment after the key.
    await expect(designer.locator('.certificate-element-select').nth(0)).toHaveText(`Text ${before[1]}`);

    const moved = await elementOrder(page);
    expect(moved[0]).toBe(before[1]);
    expect(moved[1]).toBe('certify');

    await handle.focus();
    await page.keyboard.press('Space');
    await expect(designer.locator('li.dragging')).toHaveCount(1);
    await nextFrames(page);
    await page.keyboard.press('ArrowUp');
    await expect(designer.locator('li[data-element="name"]')).toHaveAttribute('style', /transform/);
    await nextFrames(page);
    await page.keyboard.press('Space');
    await expect(designer.locator('.certificate-element-select').nth(0)).toHaveText(`Text ${before[0]}`);
    expect(await elementOrder(page)).toEqual(before);
  });

  test('drags an element to another place in the list', async ({ page }) => {
    await openDesigner(page);

    const before = await elementOrder(page);
    const target = before[3];
    await dragByHandle(
      page,
      designerOf(page).getByRole('button', { name: 'Move certify' }),
      page.locator(`li[data-element="${target}"]`),
    );

    const after = await elementOrder(page);
    expect(after).toHaveLength(9);
    expect([...after].sort()).toEqual([...before].sort());
    expect(after.indexOf('certify')).toBeGreaterThan(before.indexOf('certify'));
  });

  test('discards the changes made in the designer, and leaves the template as it was', async ({ page }) => {
    const saved = JSON.stringify((await getItem<any>(templatePath)).blueprint);
    await openDesigner(page);
    const designer = designerOf(page);

    await designer.getByRole('button', { name: 'Text certify' }).click();
    const x = designer.getByLabel('X', { exact: true });
    await x.fill('333');
    await x.press('Tab');

    // Volto asks with the browser's own confirmation before it discards.
    page.once('dialog', (dialog) => dialog.accept());
    await designer.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(designer).toHaveCount(0);

    // The form was not saved: the backend still has the blueprint it had.
    expect(JSON.stringify((await getItem<any>(templatePath)).blueprint)).toBe(saved);
  });

  test('has no accessibility violations, in the edit form and in the designer', async ({ page }) => {
    await openPage(page, editPath);
    await expect(page.getByText('9 elements', { exact: true })).toBeVisible();
    await expectNoAccessibilityViolations(page, { exclude: VOLTO_CORE_EXCLUSIONS });

    await page.getByRole('button', { name: 'Open designer' }).click();
    await expect(designerOf(page)).toBeVisible();
    await expectNoAccessibilityViolations(page, { exclude: VOLTO_CORE_EXCLUSIONS });
  });
});
