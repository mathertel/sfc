# Markdown conversion

The [`u-markdown.sfc`](../u-markdown.sfc) component uses
[markdown-it](https://github.com/markdown-it/markdown-it) to render Markdown, and
[markdown-it-attrs](https://github.com/arve0/markdown-it-attrs) to add identifiers,
classes, and other attributes.

The built browser modules are stored in this folder:

- `markdown-it.mjs`
- `markdown-it-attrs.mjs`

They are bundled from the npm packages in `node_modules` and expose the existing
`markdownit` and `markdownItAttrs` globals used by the component.

## Updating the packages and assets

From the repository root, install the latest releases and rebuild the browser modules:

```sh
npm install markdown-it@latest markdown-it-attrs@latest
npm run build:markdown
```

The `build:markdown` script bundles both installed packages with esbuild and writes
the updated `.mjs` files to this folder. Commit the updated package manifest, lock
file, and generated assets together.
