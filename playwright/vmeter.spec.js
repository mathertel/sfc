import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/test/test-vmeter.htm');
  await page.waitForFunction(() => window.meterReady);
});

test('renders SVG geometry, scale, units and dynamic attributes', async ({ page }) => {
  const meter = page.locator('#temperature');
  const fill = meter.locator('#fill');
  await expect(fill).toHaveAttribute('height', '100');
  await expect(fill).toHaveAttribute('y', '110');
  await expect(meter.locator('output')).toHaveText('15 °C');
  await expect(meter.locator('#scale text')).toHaveText(['-20', '-10', '0', '10', '20', '30', '40', '50']);
  await expect(meter.getByRole('meter')).toHaveAttribute('aria-valuenow', '15');
  await page.evaluate(() => {
    const meter = document.querySelector('#temperature');
    meter.setAttribute('value', '50');
    meter.setAttribute('units', 'K');
  });
  await expect(fill).toHaveAttribute('height', '200');
  await expect(fill).toHaveAttribute('y', '10');
  await expect(meter.locator('output')).toHaveText('50 K');
  await page.getByRole('checkbox', { name: 'Show scale' }).uncheck();
  await expect(meter.locator('#scale text')).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Show value' }).uncheck();
  await expect(meter.locator('output')).toBeHidden();
  await page.evaluate(() => {
    const meter = document.querySelector('#temperature');
    meter.setAttribute('min', '0');
    meter.setAttribute('max', '200');
    meter.setAttribute('value', '50');
  });
  await expect(fill).toHaveAttribute('height', '50');
});

test('clamps fill, selects threshold colors, and clears without losing configuration', async ({ page }) => {
  const meter = page.locator('#temperature');
  const fill = meter.locator('#fill');
  for (const [value, height, color] of [
    [-30, '0', 'rgb(65, 105, 225)'],
    [0, String(200 * 20 / 70), 'rgb(65, 105, 225)'],
    [30, String(200 * 50 / 70), 'rgb(46, 139, 87)'],
    [80, '200', 'rgb(255, 99, 71)']
  ]) {
    await meter.evaluate((element, value) => element.draw(value), value);
    await expect.poll(async () => Number(await fill.getAttribute('height'))).toBeCloseTo(Number(height), 8);
    await expect(fill).toHaveCSS('fill', color);
    await expect(meter.locator('output')).toHaveText(`${value} °C`);
  }
  await expect(meter.getByRole('meter')).toHaveAttribute('aria-valuenow', '50');
  await expect(meter.getByRole('meter')).toHaveAttribute('aria-valuetext', '80 °C');
  await page.locator('#clear').click();
  await expect(fill).toHaveAttribute('height', '0');
  await expect(meter.locator('output')).toBeEmpty();
  await expect(meter.locator('#scale text')).toHaveCount(8);
  await expect(meter.getByRole('meter')).not.toHaveAttribute('aria-valuenow');
});

test('handles default and pre-connected state, invalid data and invalid attribute ranges', async ({ page }) => {
  const result = await page.evaluate(() => {
    const meter = document.createElement('u-vmeter');
    meter.setOptions({ min: 100, max: 200, showValue: true });
    meter.draw('125');
    const errors = [];
    for (const action of [
      () => meter.draw(''),
      () => meter.draw(Infinity),
      () => meter.draw(null),
      () => meter.setOptions({ max: 100 }),
      () => meter.setOptions({ steps: 0 }),
      () => meter.setOptions({ segments: [{ value: 1, color: 'not-a-color' }] })
    ]) {
      try { action(); } catch (error) { errors.push(error.name); }
    }
    document.body.append(meter);
    meter.id = 'extra';
    return errors;
  });
  expect(result).toEqual(['TypeError', 'TypeError', 'TypeError', 'RangeError', 'RangeError', 'TypeError']);
  const meter = page.locator('#extra');
  await expect(meter.locator('#fill')).toHaveAttribute('height', '50');
  await expect(meter.locator('output')).toHaveText('125');
  await meter.evaluate(element => element.setAttribute('max', '50'));
  await expect(meter.getByRole('meter')).toHaveAttribute('aria-invalid', 'true');
  await expect(meter.locator('#fill')).toHaveAttribute('height', '0');
  await meter.evaluate(element => element.setAttribute('max', '200'));
  await expect(meter.getByRole('meter')).toHaveAttribute('aria-invalid', 'false');
  await expect(meter.locator('#fill')).toHaveAttribute('height', '50');
  await meter.evaluate(element => {
    element.setAttribute('value', '180');
    element.removeAttribute('value');
  });
  await expect(meter.locator('output')).toBeEmpty();
});

test('uses defaults and restores CSS fill when color thresholds are removed', async ({ page }) => {
  await page.evaluate(() => {
    const meter = document.createElement('u-vmeter');
    meter.id = 'default-meter';
    document.body.append(meter);
  });
  const meter = page.locator('#default-meter');
  await expect(meter.getByRole('meter')).toHaveAttribute('aria-valuemin', '0');
  await expect(meter.getByRole('meter')).toHaveAttribute('aria-valuemax', '100');
  await expect(meter.locator('#fill')).toHaveAttribute('height', '0');
  await expect(meter.locator('#scale text')).toHaveCount(0);
  await expect(meter.locator('output')).toBeHidden();
  await meter.evaluate(element => {
    element.style.setProperty('--vmeter-color', 'purple');
    element.setOptions({
      showScale: true,
      segments: [{ value: 100, color: 'red' }, { value: 50, color: 'blue' }]
    });
    element.draw(25);
  });
  await expect(meter.locator('#fill')).toHaveAttribute('height', '50');
  await expect(meter.locator('#fill')).toHaveCSS('fill', 'rgb(0, 0, 255)');
  await meter.evaluate(element => element.setOptions({ segments: [] }));
  await expect(meter.locator('#fill')).toHaveCSS('fill', 'rgb(128, 0, 128)');
  await meter.evaluate(element => {
    element.setAttribute('show-scale', '');
    element.removeAttribute('show-scale');
    element.setAttribute('show-value', '');
  });
  await expect(meter.locator('#scale text')).toHaveCount(0);
  await expect(meter.locator('output')).toBeVisible();
});
