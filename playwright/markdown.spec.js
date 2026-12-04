import { expect, test } from '@playwright/test';

test('markdown component loads ESM dependencies and renders Markdown attributes', async ({ page }) => {
  await page.goto('/test/test-markdown.htm');

  const markdown = page.locator('u-markdown');
  await expect(markdown.locator('h1').first()).toHaveText('Web component to render markdown files');
  await expect(markdown.locator('script[type="module"]')).toHaveCount(2);

  await markdown.evaluate(element => {
    element.setAttribute('textContent', '# Module check {.module-check}');
  });
  await expect(markdown.locator('h1')).toHaveClass('module-check');
});
