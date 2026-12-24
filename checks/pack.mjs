// Create a portable single-file HTML copy. Inlines every local stylesheet and script tag.
// Usage: node checks/pack.mjs [output.html]
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outName = process.argv[2] || 'WEST.html';
const read = (file) => readFileSync(resolve(root, file), 'utf8');

const page = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, file) => {
    if (/^(https?:)?\/\//.test(file)) return m;
    return `<style>\n${read(file)}\n</style>`;
  })
  .replace(/<script src="([^"]+)"><\/script>/g, (m, file) => {
    if (/^(https?:)?\/\//.test(file)) return m;
    const license = file.startsWith('vendor/') ? `/*\n${read('vendor/LICENSE.txt')}\n*/\n` : '';
    return `<script>\n${license}${read(file).replace(/<\/script/gi, '<\\/script')}\n</script>`;
  });

if (/<script src="(?!(?:https?:)?\/\/)/.test(page)) throw new Error('Unpacked local <script src>');
if (/<link rel="stylesheet" href="(?!(?:https?:)?\/\/)/.test(page)) throw new Error('Unpacked local <link rel="stylesheet">');

writeFileSync(resolve(root, outName), page, 'utf8');
console.log(`Packed ${outName} (${Buffer.byteLength(page, 'utf8')} bytes)`);
