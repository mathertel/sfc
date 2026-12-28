import test from 'node:test';
import assert from 'node:assert/strict';

import { analyzeSFC, sortSFCList } from './pack-sfc.js';

test('analyzeSFC detects an exported class and UComponent base', () => {
  const result = analyzeSFC('u-card', `
    <script>
      export default class UCard extends UComponent {}
    </script>
  `);

  assert.equal(result.tag, 'u-card');
  assert.equal(result.class, 'UCard');
  assert.equal(result.base, 'UComponent');
});

test('analyzeSFC detects named export fallback and native base', () => {
  const result = analyzeSFC('u-form', `
    <script>
      class UForm extends HTMLFormElement {}
      export default UForm;
    </script>
  `);

  assert.equal(result.class, 'UForm');
  assert.equal(result.base, 'HTMLFormElement');
});

test('analyzeSFC handles components without a class', () => {
  const result = analyzeSFC('plain', '<template><span>Plain</span></template>');

  assert.equal(result.class, '');
  assert.equal(result.base, '');
});

test('sortSFCList moves a derived class after its base class', () => {
  const list = [
    { tag: 'derived', class: 'Derived', base: 'Base', txt: 'derived' },
    { tag: 'base', class: 'Base', base: 'UComponent', txt: 'base' }
  ];

  sortSFCList(list);

  assert.deepEqual(list.map((item) => item.class), ['Base', 'Derived']);
});

test('sortSFCList handles a base chain', () => {
  const list = [
    { tag: 'input', class: 'HDWInput', base: 'HDWOutput', txt: 'input' },
    { tag: 'generic', class: 'HDWGeneric', base: 'UComponent', txt: 'generic' },
    { tag: 'output', class: 'HDWOutput', base: 'HDWGeneric', txt: 'output' }
  ];

  sortSFCList(list);

  assert.deepEqual(
    list.map((item) => item.class),
    ['HDWGeneric', 'HDWOutput', 'HDWInput']
  );
});

test('sortSFCList treats native HTML and SVG bases as known', () => {
  const list = [
    { tag: 'form', class: 'UForm', base: 'HTMLFormElement', txt: 'form' },
    { tag: 'svg', class: 'USvg', base: 'SVGElement', txt: 'svg' }
  ];

  sortSFCList(list);

  assert.deepEqual(list.map((item) => item.class), ['UForm', 'USvg']);
});

test('sortSFCList reports a missing base class', () => {
  const list = [
    { tag: 'derived', class: 'Derived', base: 'MissingBase', txt: 'derived' }
  ];

  assert.throws(
    () => sortSFCList(list),
    /SFC base class MissingBase is missing for Derived/
  );
});
