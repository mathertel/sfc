import { expect, test } from '@playwright/test';

test('markdown component loads ESM dependencies and renders Markdown extensions', async ({ page }) => {
  await page.goto('/test/test-markdown.htm');

  const markdown = page.locator('u-markdown');
  await expect(markdown.locator('h1').first()).toHaveText('Web component to render markdown files');
  await expect(markdown.locator('script[type="module"]')).toHaveCount(3);

  await markdown.evaluate(element => {
    element.setAttribute('textContent', '# Module check {.module-check}');
  });
  await expect(markdown.locator('h1')).toHaveClass('module-check');

  await markdown.evaluate(element => {
    element.setAttribute('textContent', '> [!WARNING]\n> Alert rendering check.');
  });
  await expect(markdown.locator('.markdown-alert-warning')).toContainText('Alert rendering check.');
  await expect(markdown.locator('.markdown-alert-title')).toHaveText('WARNING');
});
