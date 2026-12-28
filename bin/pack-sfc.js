#!/usr/bin/env node

// pack-sfc.js
// copy all files for the full featured web server into the dist folder
// ready to be published on http://homeding.github.io/vxx 

// ===== Packages used =====

import { readFile, writeFile, glob } from 'node:fs/promises';
import console from 'node:console';

import yargs from 'yargs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as HTMLMinifier from 'html-minifier-terser';
import { existsSync, realpathSync } from 'node:fs';

const sfcFolder = ".";
const sfcExt = ".sfc";

// the sfcList will collect all sfc to be bundled before processing the order.
// { tag: "<tagname>", class: "<classname>", base "<baseclass>" , txt: "<content>"}
let sfcList = [];

// analyze a given sfc by its tag and content
// and add class and base information.
// returns an object with analyzed information: { tag: "<tagname>", class: "<classname>", base "<baseclass>" , txt: "<content>" }
export function analyzeSFC(tag, txt) {
  const scriptMatch = txt.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
  const script = scriptMatch ? scriptMatch[1] : txt;
  let className = '';
  let classMatch = script.match(/export\s+default\s+class\s+([A-Za-z_$][\w$]*)/);

  if (classMatch) {
    className = classMatch[1];
  } else {
    const exportMatch = script.match(/export\s+default\s+([A-Za-z_$][\w$]*)/);
    const fallbackMatch = script.match(/class\s+([A-Za-z_$][\w$]*)/);
    className = exportMatch ? exportMatch[1] : (fallbackMatch ? fallbackMatch[1] : '');
  }

  const baseMatch = className
    ? script.match(new RegExp(`class\\s+${className}\\s+extends\\s+([A-Za-z_$][\\w$]*)`))
    : null;
  return {
    tag: tag,
    class: className,
    base: baseMatch ? baseMatch[1] : '',
    txt: txt
  };
} // analyzeSFC

// give the sfc list a defined order:
// Base classes must be registered before a derived SFC is loaded.
//
// The list is walked repeatedly using pos and count:
// - pos points to the entry that is currently being checked.
// - If the entry has no base class or its base class is known, the entry is
//   accepted and pos advances.
// - Otherwise the entry is moved to the end. This keeps pos at the same
//   position and allows its base class to be discovered by entries still before
//   the moved entry.
// - Native HTML and SVG base classes are already available in the browser.
// - count limits repeated moves without an accepted entry. If no entry is
//   accepted within sfcList.length moves, at least one base class cannot be resolved.
//
// UComponent is supplied by the SFC loader and is therefore known from the start.
export function sortSFCList(list = sfcList) {
  const knownClasses = new Map();
  knownClasses.set('UComponent', true);

  let pos = 0;
  let count = 0;

  while (pos < list.length) {
    const item = list[pos];

    const isNativeBase = item.base === 'HTMLElement'
      || item.base?.startsWith('HTML')
      || item.base?.startsWith('SVG');

    if (!item.base || isNativeBase || knownClasses.has(item.base)) {
      if (item.class) {
        knownClasses.set(item.class, true);
      }
      pos++;
      count = 0;
      continue;
    }

    list.splice(pos, 1);
    list.push(item);
    count++;

    if (count > list.length) {
      throw new Error(`SFC base class ${item.base} is missing for ${item.class || item.tag}.`);
    }
  }
}


// ===== Command line support =====

async function main() {
  const options = yargs(process.argv.slice(2))
    .usage('Usage: npx pack-sfc [options] <sfc-names> ... -o <outfile>')
    .example('npx pack-sfc u-code u-toast -o all', 'pack into all.sfc')
    .example('npx pack-sfc -p 0 u-code u-toast', 'pack without minifying')
    .option('v', { alias: 'verbose', describe: 'Verbose logging', type: 'boolean', demandOption: false, default: false })
    .option('p', { alias: 'pack', describe: 'pack resulting file', type: 'boolean', demandOption: false, default: true })
    .option('o', { alias: 'outfile', describe: 'name of the output file', type: 'string', demandOption: false, default: "bundle" + sfcExt })
    .alias('help', 'h')
    .demandCommand(1)
    .argv;

  if (options.verbose) {
    console.log("argv:", process.argv.join(' '))
    console.log("parsed options:", options)
  }

  // wrap component
  async function wrapSFC(sfcName, pack = false) {
    let txt;
    let tagName = sfcName.replace(/\.sfc$/, '');

    // extract tag name from path
    tagName = tagName.substring(tagName.lastIndexOf('\\') + 1);
    tagName = tagName.substring(tagName.lastIndexOf('/') + 1);

    if (!sfcName.endsWith(sfcExt)) {
      sfcName += sfcExt;
    }

    const filePath = sfcFolder + '/' + sfcName;
    if (!existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      process.exit(1);
    }

    if (options.verbose) {
      console.log(`defining ${tagName} from file ${filePath} ...`);
    }

    txt = await readFile(filePath, 'utf8');

    if (pack) {
      txt = await HTMLMinifier.minify(txt, {
        collapseWhitespace: true,
        removeComments: true,
        removeTagWhitespace: true,
        minifyCSS: true,
        minifyJS: {
          compress: {
            drop_console: true,
            drop_debugger: true
          }
        },
        verbose: true,
        quoteCharacter: "'"
      });
    }
    txt = `<sfc tag='${tagName}'>\n${txt}\n</sfc>\n`;
    sfcList.push(analyzeSFC(tagName, txt));

    return txt;
  }

  console.log(`Start bundling SFCs...`);

  let txt = '';

  for (const p of options._) {
    if (options.verbose) console.log(`processing ${p} ...`);
    if (!p.startsWith('@')) {
      const matches = [];
      if (p.includes('*') || p.includes('?') || p.includes('[')) {
        for await (const match of glob(p)) matches.push(match);
      }
      for (const name of matches.length ? matches : [p]) {
        txt += await wrapSFC(name, options.pack);
      }

    } else {
      // read file p[1...] and treat every line as a SFC name, use '//' to comment out empty lines
      const filePath = p.substring(1);
      if (!existsSync(filePath)) {
        console.error(`File not found: ${filePath}`);
        process.exit(1);
      }
      console.group(`reading file ${filePath} ...`);
      const lines = (await readFile(filePath, 'utf8')).split('\n');
      for (const line of lines) {
        if (line.startsWith('#')) continue;
        if (line.startsWith('//')) continue;
        if (line.trim()) {
          txt += await wrapSFC(line.trim(), options.pack);
        }
      }
      console.groupEnd();
    }
  }

  sortSFCList();
  txt = sfcList.map((item) => item.txt).join('');

  console.log(`writing ${options.outfile} (${txt.length} bytes)...`);
  await writeFile(options.outfile, txt, 'utf-8');

  if (options.verbose) {
    console.log(txt);
  }

  console.log(`done.`);
}

const mainFile = realpathSync(fileURLToPath(import.meta.url));
let invokedFile = '';

if (process.argv[1]) {
  const invokedPath = path.resolve(process.argv[1]);
  if (existsSync(invokedPath)) {
    invokedFile = realpathSync(invokedPath);
  } else if (existsSync(`${invokedPath}.js`)) {
    invokedFile = realpathSync(`${invokedPath}.js`);
  }
}

const isMainModule = invokedFile === mainFile;

if (isMainModule) {
  await main();
}
