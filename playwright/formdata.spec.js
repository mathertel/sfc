import { expect, test } from '@playwright/test';

test('form and DataHub stay synchronized according to the selected mode', async ({ page }) => {
  await page.goto('/test/test-formdata.htm');

  const form = page.locator('#contactForm');
  const nameInput = page.getByRole('textbox', { name: 'Name:' });
  const ageInput = page.getByRole('spinbutton', { name: 'Age:' });
  const formData = page.locator('#formData');
  const hubData = page.locator('#hubData');
  const modeButton = page.getByRole('button', { name: 'Switch to submit mode' });

  await expect(page.getByRole('heading', { name: 'Form and DataHub Sync Test' })).toBeVisible();
  await expect(nameInput).toHaveValue('Ada Lovelace');
  await expect(ageInput).toHaveValue('36');
  await expect(hubData).toContainText('"name": "Ada Lovelace"');

  await nameInput.fill('Grace Hopper');
  await expect(hubData).toContainText('"name": "Grace Hopper"');

  await modeButton.click();
  await expect(form).toHaveAttribute('dh-mode', 'submit');
  await nameInput.fill('Katherine Johnson');
  await expect(formData).toContainText('"name": "Katherine Johnson"');
  await expect(hubData).toContainText('"name": "Grace Hopper"');

  await page.getByRole('button', { name: 'Submit form' }).click();
  await expect(hubData).toContainText('"name": "Katherine Johnson"');

  await page.getByRole('button', { name: 'Change name in DataHub' }).click();
  await expect(nameInput).toHaveValue('Ada Lovelace');

  await page.getByRole('button', { name: 'Switch to sync mode' }).click();
  await nameInput.fill('Charles Babbage');
  await expect(hubData).toContainText('"name": "Charles Babbage"');

  await page.getByRole('button', { name: 'Increase age in DataHub' }).click();
  await expect(ageInput).toHaveValue('37');

  await page.getByRole('button', { name: 'Delete profile in DataHub' }).click();
  await expect(nameInput).toHaveValue('');
  await expect(ageInput).toHaveValue('');
  await expect(page.getByRole('checkbox', { name: 'Active:' })).not.toBeChecked();
});

test('DataHub preserves falsy values and deletes null or undefined properties', async ({ page }) => {
  await page.goto('/test/test-formdata.htm');
  await page.waitForFunction(() => window.datahub);

  const result = await page.evaluate(() => {
    const datahub = window.datahub;
    datahub.clear();

    datahub.publish('falsy', {
      falseValue: false,
      zeroValue: 0,
      emptyValue: ''
    });

    datahub.publish('nested', {
      keep: 'yes',
      deleteNull: 'old',
      deleteUndefined: 'old'
    });
    datahub.publish('nested', {
      deleteNull: null,
      deleteUndefined: undefined
    });

    datahub.publish('direct', { old: true });
    datahub.publish('direct', null);
    datahub.publish('missing.child', null);
    datahub.publish('missingUndefined.child', undefined);

    return {
      falseValue: datahub.get('falsy.falsevalue'),
      zeroValue: datahub.get('falsy.zerovalue'),
      emptyValue: datahub.get('falsy.emptyvalue'),
      nested: datahub.get('nested'),
      direct: datahub.get('direct'),
      missing: datahub.get('missing'),
      missingUndefined: datahub.get('missingUndefined'),
      root: datahub.get('')
    };
  });

  expect(result.falseValue).toBe(false);
  expect(result.zeroValue).toBe(0);
  expect(result.emptyValue).toBe('');
  expect(result.nested).toEqual({ keep: 'yes' });
  expect(result.direct).toBeUndefined();
  expect(result.missing).toBeUndefined();
  expect(result.missingUndefined).toBeUndefined();
  expect(result.root).toEqual({
    falsy: {
      falsevalue: false,
      zerovalue: 0,
      emptyvalue: ''
    },
    nested: { keep: 'yes' }
  });
});