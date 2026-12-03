#!/usr/bin/env node
/**
 * This source code is licensed under the terms of the
 * GNU Affero General Public License found in the LICENSE file in
 * the root directory of this source tree.
 *
 * Copyright (c) 2021-present Kaleidos INC
 */

// The `ckeditor5` package and its dependency tree use current ESM/syntax
// (package.json "exports" maps, class fields, optional chaining, numeric
// separators) that this project's Angular 10 / webpack 4 / TypeScript 3.9
// toolchain can't parse or resolve. Rather than fight that gap feature by
// feature, pre-bundle `ckeditor5` into one flat ES module with esbuild
// (which understands all of that correctly) from the real, auditable npm
// package source. webpack never sees ckeditor5's source: the editor
// component loads this output file at runtime via a plain dynamic
// `import()` with a `webpackIgnore` comment, and the browser's own ESM
// loader runs it directly.
const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const outdir = path.join(__dirname, '..', 'src', 'assets', 'ckeditor5');
fs.mkdirSync(outdir, { recursive: true });

esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'ckeditor5-entry.js')],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  outfile: path.join(outdir, 'ckeditor5-bundle.js'),
});

for (const css of ['ckeditor5.css', 'ckeditor5-content.css']) {
  fs.copyFileSync(
    path.join(__dirname, '..', 'node_modules', 'ckeditor5', 'dist', css),
    path.join(outdir, css)
  );
}

console.log('bundle-ckeditor5: wrote ckeditor5-bundle.js and CSS to src/assets/ckeditor5/');
