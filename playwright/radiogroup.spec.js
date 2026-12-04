import { expect, test } from '@playwright/test';

const formData = (page) => page.locator('#myForm').evaluate(form => Array.from(new FormData(form)));

test.beforeEach(async ({ page }) => {
  await page.goto('/test/test-radiogroup.htm');
  await expect(page.locator('#speed')).toHaveAttribute('role', 'radiogroup');
});

test('adds roles and names without changing the inner content', async ({ page }) => {
  const group = page.locator('#speed');
  const radios = group.locator('> *');

  await expect(radios).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(radios.nth(i)).toHaveAttribute('role', 'radio');
    await expect(radios.nth(i)).toHaveAttribute('name', 'speedmode');
    await expect(radios.nth(i)).toHaveText(`Option-${i + 1}`);
  }
  await expect(group.locator('span')).toHaveCount(3);
  await expect(page.getByRole('radiogroup')).toHaveCount(3);
});

test('clicking marks exactly the clicked element as checked and sets the value', async ({ page }) => {
  const group = page.locator('#speed');
  const option = (n) => group.getByRole('radio', { name: `Option-${n}` });

  await expect(group).not.toHaveAttribute('value');
  await expect(group.locator('[checked]')).toHaveCount(0);

  await option(2).click();
  await expect(group).toHaveAttribute('value', '2');
  await expect(option(2)).toHaveAttribute('checked', '');
  await expect(option(2)).toHaveAttribute('aria-checked', 'true');
  await expect(group.locator('[checked]')).toHaveCount(1);

  await option(3).click();
  await expect(group).toHaveAttribute('value', '3');
  await expect(option(3)).toBeChecked();
  await expect(option(2)).not.toBeChecked();
  await expect(group.locator('[checked]')).toHaveCount(1);
});

test('dispatches input and change events on user selection', async ({ page }) => {
  const group = page.locator('#speed');
  await group.evaluate(el => {
    window.events = [];
    el.addEventListener('input', () => window.events.push('input'));
    el.addEventListener('change', () => window.events.push('change'));
  });

  await group.getByRole('radio', { name: 'Option-1' }).click();
  await group.getByRole('radio', { name: 'Option-1' }).click();
  expect(await page.evaluate(() => window.events)).toEqual(['input', 'change']);
});

test('contributes the value to the form data', async ({ page }) => {
  await expect.poll(() => formData(page)).toEqual([['theme', 'light'], ['size', 'm']]);

  await page.locator('#speed').getByRole('radio', { name: 'Option-1' }).click();
  await page.locator('#theme').getByRole('radio', { name: 'Dark' }).click();
  await page.locator('#size').getByRole('radio', { name: 'large' }).click();

  await expect.poll(() => formData(page)).toEqual([['speedmode', '1'], ['theme', 'dark'], ['size', 'l']]);
  await expect(page.locator('#data')).toContainText('["speedmode","1"]');
});

test('button radios do not submit the form', async ({ page }) => {
  await page.locator('#theme').getByRole('radio', { name: 'System' }).click();
  await expect(page.locator('#theme')).toHaveAttribute('value', 'system');
  await expect(page.locator('#submitted')).toHaveText('0');
});

test('native radio inputs stay in sync with the group', async ({ page }) => {
  const group = page.locator('#size');
  const small = group.getByRole('radio', { name: 'small' });
  const medium = group.getByRole('radio', { name: 'medium' });

  await expect(group).toHaveAttribute('value', 'm');
  await expect(medium).toBeChecked();

  await small.click();
  await expect(group).toHaveAttribute('value', 's');
  await expect(small).toBeChecked();
  await expect(medium).not.toBeChecked();
  expect(await formData(page)).toEqual([['theme', 'light'], ['size', 's']]);
});

test('setting the value attribute updates the checked element', async ({ page }) => {
  const group = page.locator('#theme');
  await group.evaluate(el => { el.value = 'system'; });
  await expect(group.getByRole('radio', { name: 'System' })).toHaveAttribute('checked', '');
  await expect(group.locator('[checked]')).toHaveCount(1);
});

test('form reset restores the initial values', async ({ page }) => {
  await page.locator('#speed').getByRole('radio', { name: 'Option-3' }).click();
  await page.locator('#theme').getByRole('radio', { name: 'Dark' }).click();
  await page.locator('#size').getByRole('radio', { name: 'large' }).click();

  await page.getByRole('button', { name: 'Reset' }).click();

  await expect(page.locator('#speed')).not.toHaveAttribute('value');
  await expect(page.locator('#speed [checked]')).toHaveCount(0);
  await expect(page.locator('#theme')).toHaveAttribute('value', 'light');
  await expect(page.locator('#size')).toHaveAttribute('value', 'm');
  await expect.poll(() => formData(page)).toEqual([['theme', 'light'], ['size', 'm']]);
});

test('arrow keys and space select radio elements', async ({ page }) => {
  const group = page.locator('#speed');
  const option = (n) => group.getByRole('radio', { name: `Option-${n}` });

  await option(1).focus();
  await page.keyboard.press('Space');
  await expect(group).toHaveAttribute('value', '1');

  await page.keyboard.press('ArrowRight');
  await expect(group).toHaveAttribute('value', '2');
  await expect(option(2)).toBeFocused();

  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(group).toHaveAttribute('value', '3');
});

test.describe('touch', () => {
  test.use({ hasTouch: true });

  test('tapping selects a radio element', async ({ page }) => {
    const group = page.locator('#speed');
    await group.getByRole('radio', { name: 'Option-2' }).tap();
    await expect(group).toHaveAttribute('value', '2');
    await expect(group.locator('[checked]')).toHaveCount(1);
  });
});
