// Draws a quick look at the Bud masters while drawing them: node scripts/bud-sheet.mjs out.png [name…]
import { writeFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { flatten } from './bud.mjs';
const all = {};
for (const b of readdirSync('masters/bud').sort()) Object.assign(all, (await import(pathToFileURL(`masters/bud/${b}`))).default);
const [out, ...pick] = process.argv.slice(2);
const names = pick.length ? pick : Object.keys(all);
const cols = 6, cw = 232, rh = 74;
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cw}" height="${Math.ceil(names.length / cols) * rh}"><rect width="100%" height="100%" fill="#F5F4F9"/>`;
names.forEach((n, i) => {
  const x = (i % cols) * cw, y = Math.floor(i / cols) * rh;
  ['bowline', 'softcut'].forEach((st, j) => {
    const [ink, acc] = flatten(all[n][j], st);
    const g = `<path d="${ink}" fill="#221B33"/><path d="${acc}" fill="#6E5FF0"/>`;
    s += `<g transform="translate(${x + 8 + j * 104} ${y + 4}) scale(2.2)">${g}</g><g transform="translate(${x + 66 + j * 104} ${y + 16}) scale(1)">${g}</g>`;
  });
  s += `<text x="${x + 8}" y="${y + 68}" font-family="monospace" font-size="11" fill="#555">${n}</text>`;
});
writeFileSync(out, new Resvg(s + '</svg>', { font: { loadSystemFonts: true } }).render().asPng());
console.log(names.length, 'of', Object.keys(all).length);
