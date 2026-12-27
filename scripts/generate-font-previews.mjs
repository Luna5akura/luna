// Optional refresh after changing the demo text or fonts. Requires pyftsubset
// (FontTools with Brotli) and hb-subset for collections. Normal builds use
// the prebuilt files and do not require either tool.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const cssPath = 'src/pages/RandomFont.css';
const marker = '/* Generated preview faces';
const css = readFileSync(cssPath, 'utf8').split(marker)[0].trimEnd();
const examples = ['src/pages/RandomFont.tsx', 'src/pages/Spark/index.tsx']
  .map(path => readFileSync(path, 'utf8')).join('');
const chars = [...new Set(Array.from(examples, c => c.codePointAt(0)))]
  .filter(code => code > 255).sort((a, b) => a - b);
const ranges = ['U+0020-00FF', ...chars.map(n => 'U+' + n.toString(16))].join(',');
const dir = 'src/assets/font-previews';
mkdirSync(dir, { recursive: true });

// Chromium rejects the original vhea tables in the first two fonts and
// the legacy cmap in the collection. Supply full, compatible fallbacks.
const repair = new Map([
  ['Aabukeyan', 'AABUKEYAN-2.TTF'],
  ['BaiTuoHeLiMa', '拜托 这河狸嘛.TTF'],
  ['DFSoGe7', 'DFSOGE7.TTC'],
]);
const sources = new Map(repair);
for (const [, family, file] of css.matchAll(/font-family: '([^']+)'; src: url\('\/font\/([^']+)'\)/g)) {
  if (statSync('public/font/' + file).size >= 150000) sources.set(family, file);
}

const faces = [];
function generate(family, file, full) {
  const collection = /\.ttc$/i.test(file);
  const output = family + (full ? '-full' : '') + (collection ? '.ttf' : '.woff2');
  const args = [
    'public/font/' + file, '--unicodes=' + (full ? '*' : ranges),
    '--name-IDs=*', '--name-languages=*', '--output-file=' + dir + '/' + output,
  ];
  if (collection) {
    execFileSync('hb-subset', args);
  } else {
    if (repair.has(family)) args.push('--drop-tables+=vhea,vmtx');
    execFileSync('pyftsubset', [
      ...args, '--flavor=woff2', '--layout-features=*', '--no-recalc-timestamp',
    ]);
  }
  faces.push(`@font-face {
  font-family: '${family}';
  src: url('../assets/font-previews/${output}') format('${collection ? 'truetype' : 'woff2'}');
  font-display: swap;${full ? '' : '\n  unicode-range: ' + ranges + ';'}
}`);
}

for (const [family, file] of sources) {
  if (repair.has(family)) generate(family, file, true);
  generate(family, file, false);
}
writeFileSync(cssPath, css + '\n\n' + marker + ' from scripts/generate-font-previews.mjs */\n' + faces.join('\n') + '\n');
