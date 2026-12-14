---
title: Create a new sfc component
applyTo: "*.sfc,doc/u-*.md,test/test-*.htm,playwright/*.spec.js"
description: Step-by-step plan for creating a new SFC web component (u-*.sfc), including its documentation, test page, and Playwright test
---

## Plan for creating a new SFC component

Work step by step and confirm the design with the user before implementing.

1. **Clarify the purpose**
   * Define what the component does and name it `u-<name>` (lowercase, with a hyphen).
   * Decide whether it extends a native element, such as `<script extends="button">`,
     or a plain `UComponent`.
   * Check existing `u-*.sfc` components for overlap or reusable patterns.

2. **Design the public API**
   * List the attributes for `static observedAttributes`.
   * List the externally available methods and properties.
   * List any events the component dispatches.
   * Decide whether the component uses `window.datahub` for publishing or subscribing.

3. **Choose the template mode**
   * `<template open>` or `<template closed>` for shadow DOM encapsulation.
   * `<template light>` to render into the light DOM.
   * Use `scoped` styles for component-internal styling. Styles without `scoped` are
     added to `document.head` for every instance.

4. **Create `u-<name>.sfc` in the repository root**
   * Start with the header comment block that includes the file name, short description,
     copyright, BSD-3-Clause license, and a usage example. Use `u-card.sfc` as a template.
   * Add the `<template>`, `<style>`, and `<script>` blocks.
   * The `<script>` must `export default` the component class.

5. **Implement the component class**
   * Keep the `UComponent` lifecycle intact (`constructor` → `connectedCallback` → `init()`).
   * Synchronize attribute state in `attributeChangedCallback`; do not read attributes
     with `getAttribute()`.
   * Name event handlers in lowercase, such as `onclick(evt)`, not `onClick`.
   * Load script dependencies with `importScript()`, which resolves URLs against
     `this.constructor.url`.
   * Use `console.debug(...)` only for tracing. Packing for a bundle removes console output
     and `debugger` statements.

6. **Write the documentation in `doc/u-<name>.md`**
   * Start with a short introduction the purpose and a short overview of the component.
   * Include `## Setup`,
   * Include `## Example code how to use it`
   * Include `## Instance Properties`,
   * Include `## Instance Methods`,
   * Include `## Styling` if the component has specific styles, slots or parts that need
     to be documented.
   * follow the documentation rules in `copilot-instructions.md`.

7. **Create the test page `test/test-<name>.htm`**
   * Load `/loader.js`, then call `window.loadComponent('u-<name>,u-markdown')`.
   * Show typical usage and add buttons that change attributes or call methods.
   * Embed the documentation with `<u-markdown src="../doc/u-<name>.md"></u-markdown>`;
     do not link directly to the `.md` file.

8. **Register the component**
   * Add a link to the test page in `test/index.htm`.
   * Add a row to the component table in `doc/index.md`, or run the **Component Index**
     agent.

9. **Add an end-to-end test in `playwright/<name>.spec.js`**
   * Cover rendering, attribute changes, and key interactions.

10. **Verify**
    * Run `npm run serve` and open `test/test-<name>.htm` in a browser to check it manually.
    * Run `npm run test:e2e` for the Playwright tests.
    * Run `npm run build:bundle` to confirm the component packs into `bundle.sfc`.

