// Writes svg/<style>/<icon>.svg and docs/preview.svg from the built components, so the files
// always match what React renders. Runs at the end of `npm run build`.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { variants } from '../dist/index.js';
import { icons, iconNames } from '../dist/registry.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pascal = (n) => n.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

/** One icon as a standalone SVG: fixed ids, no CSS variables, ink left as currentColor. */
export function svg(name, variant, props = {}, id = name) {
  return renderToStaticMarkup(createElement(icons[pascal(name)], { variant, ...props }))
    .replace(/ml-([mfgh])-[A-Za-z0-9_-]+/g, `ml-$1-${id}`)
    .replace(/var\(--ml-accent, (#[0-9A-Fa-f]+)\)/g, '$1')
    .replace(/style="stroke-width:var\(--ml-stroke, 2\)"/g, 'stroke-width="2"')
    .replace(/style="stroke-width:([\d.]+)"/g, 'stroke-width="$1"')
    .replace(/style="fill-opacity:var\(--ml-tone-opacity, 0.28\)"/g, 'fill-opacity="0.28"')
    .replace(/ (class|data-variant|aria-hidden)="[^"]*"/g, '')
    .replace(/ style="color:[^"]*"/, ' overflow="visible"');
}

/** A labelled sheet: one row per style, one column per icon. */
export function sheet(names, { cell = 56, styles = variants, bg = '#F2F0EA' } = {}) {
  const look = {
    line: ['#09080F'], sharp: ['#09080F'], duotone: ['#1F3A8A'], tint: ['#09080F', '#FF5A36'], layered: ['#09080F', '#8B7CFF'],
    block: ['#09080F', '#FF5A36'], extrude: ['#3A2C86', '#8B7CFF'], pixel: ['#09080F', '#E5484D'], tile: ['#FFFFFF', '#3E63DD'],
    print: ['#09080F', '#FF5A36'], sketch: ['#1B1A22', '#3E9BFF'], facet: ['#2B1E6B', '#8B7CFF'], clay: ['#3A2C86', '#FF8FB8'],
    glass: ['#123A5C', '#2E9BFF'], sticker: ['#09080F', '#C6F432'],
    bowline: ['#221B33', '#6E5FF0'], softcut: ['#221B33', '#6E5FF0']
  };
  const w = 100 + names.length * cell, h = 32 + styles.length * cell;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" rx="16" fill="${bg}"/>`;
  styles.forEach((v, r) => {
    const [ink, accent] = look[v] ?? ['#09080F', '#FF5A36'];
    out += `<text x="20" y="${16 + r * cell + 21}" font-family="ui-monospace, monospace" font-size="12" fill="#3D3A46">${v}</text>`;
    names.forEach((n, i) => {
      const body = svg(n, v, { accent }, `p${r}-${i}`).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      out += `<g transform="translate(${100 + i * cell} ${16 + r * cell}) scale(1.33)" fill="none" color="${ink}">${body}</g>`;
    });
  });
  return out + '</svg>\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(root, 'svg');
  rmSync(dir, { recursive: true, force: true });
  for (const v of variants) {
    mkdirSync(join(dir, v), { recursive: true });
    for (const n of iconNames) writeFileSync(join(dir, v, `${n}.svg`), svg(n, v) + '\n');
  }
  mkdirSync(join(root, 'docs'), { recursive: true });
  writeFileSync(join(root, 'docs/preview.svg'), sheet(['shield-check', 'camera', 'calendar', 'users', 'trophy', 'bell', 'folder', 'lock', 'coffee', 'sparkles', 'rocket', 'settings']));
  console.log(`${variants.length * iconNames.length} SVG files in ${variants.length} styles.`);
}
