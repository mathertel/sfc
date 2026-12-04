# Markdown conversion

The [`u-markdown.sfc`](../u-markdown.sfc) component uses
[markdown-it](https://github.com/markdown-it/markdown-it) to render Markdown, and
[markdown-it-attrs](https://github.com/arve0/markdown-it-attrs) to add identifiers,
classes, and other attributes. GitHub-style alerts are supported by
[@mdit/plugin-alert](https://mdit-plugins.github.io/alert.html).

The built browser modules are stored in this folder:

- `markdown-it.mjs`
- `markdown-it-attrs.mjs`
- `markdown-it-alert.mjs` from the `@mdit/plugin-alert` package

They are bundled from the npm packages in `node_modules` and expose the existing
`markdownit`, `markdownItAttrs`, and `markdownItAlert` globals used by the component.

## Updating the packages and assets

From the repository root, install the latest releases and rebuild the browser modules:

```sh
npm install markdown-it@latest markdown-it-attrs@latest @mdit/plugin-alert@latest
npm run build:markdown
```

The `build:markdown` script bundles the installed packages with esbuild and writes
the updated `.mjs` files to this folder. Commit the updated package manifest, lock
file, and generated assets together.
