import { expect, test } from '@playwright/test';

test('registers inherited event handlers on SFC subclasses', async ({ page }) => {
  await page.goto('/test/test-card.htm');
  await page.evaluate(() => window.allSFCLoaded);
  const result = await page.evaluate(async () => {
    await window.loadComponent('u-include');
    const UInclude = window.sfc.defined.UInclude;
    UInclude.prototype.oninheritedtest = function() {
      this.dataset.handled = 'true';
    };

    class DerivedInclude extends UInclude {}
    customElements.define('test-inherited-handler', DerivedInclude);

    const element = document.createElement('test-inherited-handler');
    element.setAttribute('ref', '#missing-template');
    document.body.append(element);
    element.dispatchEvent(new Event('inheritedtest'));
    return element.dataset.handled;
  });

  expect(result).toBe('true');
});

test('reports imported script failures and does not initialize the component', async ({ page }) => {
  await page.goto('/test/test-card.htm');
  await page.evaluate(() => window.allSFCLoaded);
  const result = await page.evaluate(async () => {
    await window.loadComponent('u-include');
    const UInclude = window.sfc.defined.UInclude;

    class BrokenScriptComponent extends UInclude {
      constructor() {
        super();
        this.importScript('missing-loader-test-script.js');
      }

      init() {
        this.dataset.initialized = 'true';
      }
    }

    BrokenScriptComponent.url = location.href;
    customElements.define('test-script-load-failure', BrokenScriptComponent);

    const element = document.createElement('test-script-load-failure');
    const failure = new Promise(resolve => {
      element.addEventListener('sfcerror', event => resolve(event.detail.src), { once: true });
    });
    document.body.append(element);
    const src = await failure;
    return {
      src,
      initialized: element.dataset.initialized === 'true',
      outstandingScripts: element._scriptsUnloaded,
    };
  });

  expect(result.src).toContain('missing-loader-test-script.js');
  expect(result.initialized).toBe(false);
  expect(result.outstandingScripts).toBe(0);
});
