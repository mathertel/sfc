# Copilot instructions — sfc

Purpose: Quickly orient an AI coding agent to be productive in this repository.

* **Big picture:** This project implements a "Single File Components" (SFC) system that
  loads `.sfc` files in the browser and registers them as Web Components. Key runtime
  pieces are `src/loader.ts` (the SFC loader / `UComponent`) and `src/data-hub.ts` (a
  client-side pub/sub data layer). Components live as `*.sfc` files at repository root
  (e.g. `u-card.sfc`).

* **Where to look first:** `README.md` (project goals), `src/loader.ts` (how SFCs are
  parsed and defined), `src/data-hub.ts` (publish/subscribe semantics), `test/index.htm`
  (integration test harness), and `doc/` for component docs.

* **Don't use:** Exclude any information from the file `_temp.md` (project raw ideas and notes) , any
  back files `*.bak` and files from the `_back` folder (older versions of files).

* When asked to create a new SFC component, read and follow the step-by-step plan in
`.github/instructions/new-sfc.instructions.md` before creating any files.

* **Build & dev commands (explicit):**
  
  * **Type check:** `npm run test:src` — runs `tsc -noEmit -p src\\tsconfig.json` (fast
    feedback for TS changes).
  * **Build:** `npm run build` — runs type check and builds the `loader.js`
    bundle used to load SFC components.
  * **Dev:** `npm run dev` — runs the loader watch and serves `test/index.htm`
    for live testing.
  * **Serve test pages:** `npm run serve` — runs a simple static server. Use this
    command also to run the test pages in a browser. In general opening `test/index.htm`
    can be used as a starting point.

  * **Bundle SFCs:** `npm run build:bundle` — uses the `pack-sfc` CLI
    (`bin/pack-sfc.js`) to create `bundle.sfc`.

* **Important runtime conventions and gotchas:**
  
  * SFC syntax: an SFC is an HTML file with `<template>`, `<style>`, and `<script>`
    blocks. The `<script>` **must** `export default` the component class.
  * Declare component attributes in `static observedAttributes` and synchronize
    internal state in `attributeChangedCallback`; avoid reading them with `getAttribute()`.
  * Event handler methods must be named in all-lowercase after the `on` prefix. Example:
    use `onclick(evt) { ... }` **not** `onClick` — the loader checks `key.toLowerCase()`
    and logs an error if not lower-case.
  * Template modes: `<template open|closed|light>` choose shadow DOM mode (open/closed)
    or light DOM.
  * Styling behavior in `UComponent`: styles with `scoped` are cloned into `uRoot`;
    styles **without** `scoped` are cloned into `document.head` during construction
    (currently this happens per instance, not globally once).
  * Script `extends` attribute: to extend native elements, add `extends="button"` on the
    `<script>` and export the class accordingly — see `loader.ts` define flow.
  * The loader imports scripts by building a `Blob` from the `<script>` text and using
    `import(URL.createObjectURL(...))`.
  * Relative `src` rewriting inside `<template>` is **not** done automatically by the
    loader. For script dependencies inside component code, use `importScript()` which
    resolves URLs against `this.constructor.url`.

* **Coding style**

  * In the sources (*.sfc) use console.debug(...) only for any interesting tracing that
    may help during debugging and further development. console output and remaining
    debugger statements will be removed when packing the controls into a bundle.

* **DataHub specifics (from `u-datahub.sfc`):**

  * Access via `window.datahub` (global singleton created at end of file).
  * Paths use dot `.` as delimiter internally for callbacks and matching. `subscribe()`
    normalizes match patterns to lowercase and converts wildcards to regex. Wildcards:
    `*` (single segment), `**` (multi-segment).
  * To persist hub data use `window.datahub.configurePersistence(localStorage, 'datahub')`.

* **When modifying core files:**

  * Preserve the public behaviors of `window.sfc`, `window.loadComponent`, and
    `window.datahub` (loader API `loadComponent`, `genID`, and data hub
    `publish/subscribe/get`).
  * Production builds rely on `esbuild` flags `--drop:console --drop:debugger`. Keep
    these flags for smaller production artifacts.

* **Examples to inspect before code changes:**

  * Component example: `u-card.sfc`, `u-toast.sfc` (how template/style/script are
    composed).
  * Loader implementation: `src/loader.ts` (how components are parsed, defined and how
    `UComponent` initializes shadow/template/style).
  * Data layer: `u-datahub.sfc` and `/doc/u-datahub.md`

* **Tests / quick local verification:**

  * Start dev server: `npm run dev` and open the served `test/index.htm` to manually
    exercise components.
  * After TypeScript edits run `npm run test:src` to catch typing errors quickly.

* **Agent behavior rules (project-specific):**

  * Do not change the SFC file format or `loader` public behavior unless implementing a
    backward-compatible improvement. Many demo/test pages depend on the exact parsing
    behavior.
  * Favor minimal, focused changes that preserve the `UComponent` lifecycle
    (`connectedCallback`/`init`) and the `datahub` API.

If anything here is unclear or you want other repository conventions added (linting, release steps, CI), tell me which area to expand.

## Documentation of the components

Each component implemented as a *.sfc file has a corresponding documentation in the
folder `/doc` using a markdown file with the name of the component from the*.sfc
filename.

* Include a Level 2 Header titled "Setup" that includes 2 code snippets how to include
  the component in a page.

  * create the code snippet that includes loading the loader and the component
  * create the code snippet that instantiates the component and shows the specific
    attributes as example.

* Include a Level 2 Header titled "Instance Properties"

  * include a list of the component attributes with a short description that are listed
    in observedAttributes.

* Include a Level 2 Header titled "Instance Methods"
  * include a list of all methods of the class with a short description that are
    available externally.

## Test pages

* Do not link directly to component `.md` documentation from `test-*.htm` pages. Load
  `u-markdown` and embed the documentation with `<u-markdown src="../doc/u-....md"></u-markdown>`.
