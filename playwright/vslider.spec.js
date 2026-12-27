import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/test/test-vslider.htm');
  await page.waitForFunction(() => window.vsliderReady);
});

test('renders the native vertical range and contributes to form data', async ({ page }) => {
  const slider = page.locator('#volume');
  const range = slider.locator('input[type="range"]');
  const rangeBox = slider.locator('.range-box');

  await expect(slider).toHaveAttribute('value', '50');
  await expect(range).toHaveAttribute('min', '0');
  await expect(range).toHaveAttribute('max', '100');
  await expect(range).toHaveAttribute('step', '1');
  await expect(slider).toHaveCSS('width', '64px');
  await expect(slider).toHaveCSS('height', '192px');
  await expect(rangeBox).toHaveCSS('height', '192px');
  await expect(slider.locator('div')).toHaveCount(1);
  await expect(slider.locator('.range-head')).toHaveCount(0);

  await range.fill('75');
  await expect(slider).toHaveAttribute('value', '75');
  await expect(page.locator('#form-data')).toContainText('"75"');

  await range.press('ArrowUp');
  await expect.poll(async () => slider.evaluate(element => element.getValue())).toBeGreaterThanOrEqual(76);
});

test('supports value methods, attributes, reset and disabled state', async ({ page }) => {
  const slider = page.locator('#volume');
  const range = slider.locator('input[type="range"]');

  await slider.evaluate(element => element.setValue(125));
  await expect(slider).toHaveAttribute('value', '100');
  await expect(range).toHaveValue('100');

  await slider.evaluate(element => element.setValue(-10));
  await expect(slider).toHaveAttribute('value', '0');
  await expect(range).toHaveValue('0');

  await slider.evaluate(element => element.setAttribute('step', '5'));
  await expect(range).toHaveAttribute('step', '5');

  await slider.evaluate(element => element.setAttribute('disabled', ''));
  await expect(range).toBeDisabled();
  await expect.poll(() => slider.evaluate(element => {
    const form = element.closest('form');
    return form ? Array.from(new FormData(form)).some(([name]) => name === 'volume') : true;
  })).toBe(false);
  await slider.evaluate(element => element.removeAttribute('disabled'));
  await expect(range).toBeEnabled();
  await expect.poll(() => slider.evaluate(element => {
    const form = element.closest('form');
    return form ? Array.from(new FormData(form)).some(([name]) => name === 'volume') : false;
  })).toBe(true);

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(slider).toHaveAttribute('value', '50');
  await expect(range).toHaveValue('50');
});

test('supports custom height and keeps the rotated input inside the box', async ({ page }) => {
  const compact = page.locator('#compact');
  const rangeBox = compact.locator('.range-box');
  const range = compact.locator('input[type="range"]');

  await expect(compact).toHaveCSS('height', '128px');
  await expect(compact).toHaveCSS('width', '64px');
  await expect(rangeBox).toHaveCSS('width', '64px');
  await expect.poll(async () => {
    const box = await rangeBox.boundingBox();
    const control = await range.boundingBox();
    return box && control
      ? control.x >= box.x - 1 &&
        control.y >= box.y - 1 &&
        control.x + control.width <= box.x + box.width + 1 &&
        control.y + control.height <= box.y + box.height + 1
      : false;
  }).toBe(true);
});
