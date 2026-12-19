// Keeps starter.html in step with tokens.css, components.css and dls.js.
// Run from the repository root after changing any of those files:  node tools/sync-starter.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let html = read('starter.html');
const css = read('tokens.css') + '\n' + read('components.css') + '\n';
const js = read('dls.js');

const a = html.indexOf('<style>\n') + '<style>\n'.length;
const b = html.indexOf('</style>');
if (a < 8 || b < a) throw new Error('No <style> block found in starter.html');
html = html.slice(0, a) + css + html.slice(b);

const start = html.indexOf('<!-- dls.js ');
const end = html.indexOf('<!-- dls.js end -->');
if (start < 0 || end < start) throw new Error('No dls.js block found in starter.html');
const version = (js.match(/runtime v([\d.]+)/) || [])[1] || '';
html = html.slice(0, start) +
  `<!-- dls.js v${version} start: replace this block with the newest dls.js when you upgrade -->\n<script>\n${js}</script>\n` +
  html.slice(end);
html = html.replace(/<meta name="dls-version" content="[^"]*">/, `<meta name="dls-version" content="${version}">`);

writeFileSync(new URL('../starter.html', import.meta.url), html);
console.log('starter.html now carries tokens.css, components.css and dls.js v' + version);
