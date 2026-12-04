import { expect, test } from '@playwright/test';

test('gauge chart initializes and responds to controls', async ({ page }) => {
  await page.goto('/test/test-gauge.htm');

  const gauge = page.locator('#g1');
  const segments = gauge.locator('path.segment');
  const value = gauge.locator('#value');
  const needle = gauge.locator('#needle');

  await expect(segments).toHaveCount(1);
  await expect(segments.first()).toBeVisible();
  await expect(segments.first()).not.toHaveAttribute('d', /NaN/);
  await expect(value).toHaveText('60');
  await expect(needle).toHaveAttribute('transform', /rotate\(45/);

  await page.locator('#g1-inc').click();
  await expect(page.locator('#g1-cur')).toHaveText('70');
  await expect(value).toHaveText('70');
  await expect(needle).toHaveAttribute('transform', /rotate\(52\.5/);

  await page.locator('#g1-val').fill('240');
  await expect(value).toHaveText('240');
  await expect(needle).toHaveAttribute('transform', /rotate\(180/);
  await page.locator('#g1-inc').click();
  await expect(value).toHaveText('240');
});
