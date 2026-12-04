#!/usr/bin/env node

import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assets = resolve(root, "assets");

await mkdir(assets, { recursive: true });

const bundles = [
  {
    file: "markdown-it.mjs",
    source: `
      import MarkdownIt from "markdown-it";
      globalThis.markdownit = MarkdownIt;
      export default MarkdownIt;
    `,
  },
  {
    file: "markdown-it-attrs.mjs",
    source: `
      import markdownItAttrs from "markdown-it-attrs";
      globalThis.markdownItAttrs = markdownItAttrs;
      export default markdownItAttrs;
    `,
  },
  {
    file: "markdown-it-alert.mjs",
    source: `
      import { alert } from "@mdit/plugin-alert";
      globalThis.markdownItAlert = alert;
      export { alert };
    `,
  },
];

await Promise.all(
  bundles.map(({ file, source }) =>
    build({
      stdin: {
        contents: source,
        loader: "js",
        resolveDir: root,
        sourcefile: file,
      },
      bundle: true,
      format: "esm",
      platform: "browser",
      target: "es2020",
      minify: true,
      outfile: resolve(assets, file),
    }),
  ),
);

console.log(`Built markdown assets in ${assets}`);
