import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('dist/vendor', {recursive: true});
for (const [from, to] of [
  ['node_modules/pdfjs-dist/build/pdf.mjs', 'dist/vendor/pdf.mjs'],
  ['node_modules/pdfjs-dist/build/pdf.worker.mjs', 'dist/vendor/pdf.worker.mjs'],
  ['node_modules/mammoth/mammoth.browser.min.js', 'dist/vendor/mammoth.browser.min.js'],
  ['node_modules/pdfjs-dist/LICENSE', 'dist/vendor/PDFJS-LICENSE'],
  ['node_modules/mammoth/LICENSE', 'dist/vendor/MAMMOTH-LICENSE'],
]) await copyFile(from, to);
console.log('CaseBridge static app prepared in dist/');
