// Renders every icon in every style and checks the aliases. Run after `npm run build`.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, readFileSync } from 'node:fs';
import * as ML from '../dist/index.js';
import { icons, iconNames, legacyNames, resolveIcon } from '../dist/registry.js';
import * as Lucide from '../dist/lucide.js';
import * as FA from '../dist/fontawesome.js';

const fail = [];

for (const [name, Icon] of Object.entries(icons)) {
  for (const variant of ML.variants) {
    try {
      const html = renderToStaticMarkup(createElement(Icon, { variant, size: 16 }));
      if (!html.includes(`data-variant="${variant}"`)) fail.push(`${name} ${variant}: fell back to another style`);
      if (/NaN|undefined/.test(html)) fail.push(`${name} ${variant}: broken path`);
      if (!html.startsWith('<svg') || !html.includes('<path')) fail.push(`${name} ${variant}: no drawing`);
    } catch (e) {
      fail.push(`${name} ${variant}: ${e.message}`);
    }
  }
}

// Accessibility: decorative by default, named when given a title.
const plain = renderToStaticMarkup(createElement(ML.ShieldCheck));
if (!plain.includes('aria-hidden="true"')) fail.push('icons should be aria-hidden by default');
const named = renderToStaticMarkup(createElement(ML.ShieldCheck, { title: 'Verified' }));
if (!named.includes('role="img"') || !named.includes('<title')) fail.push('title should name the icon');

// Every stored legacy name resolves to a real icon, never the fallback by accident.
for (const [legacy, target] of Object.entries(legacyNames)) {
  if (!iconNames.includes(target)) fail.push(`alias ${legacy} -> missing ${target}`);
  const C = resolveIcon(legacy);
  if (!C || C.displayName !== target.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('')) fail.push(`resolveIcon(${legacy}) gave ${C && C.displayName}`);
}
if (resolveIcon('definitely-not-an-icon') !== ML.FileText) fail.push('unknown names should fall back to FileText');
if (resolveIcon('AlertTriangle') !== ML.TriangleAlert) fail.push('AlertTriangle should resolve to TriangleAlert');
if (Lucide.Loader2 !== ML.Spinner) fail.push('lucide Loader2 should be Spinner');
if (FA.faXmark !== ML.X) fail.push('fontawesome faXmark should be X');

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
// The site's release list drives its "Just added" section, so it has to match what ships.
const releases = JSON.parse(readFileSync(new URL('../site/src/releases.json', import.meta.url)));
if (releases[0].version !== pkg.version) fail.push(`site/src/releases.json starts at ${releases[0].version}, package.json is ${pkg.version}`);
for (const n of releases[0].icons) if (!iconNames.includes(n)) fail.push(`releases.json lists ${n}, which does not exist`);

// The native exports carry every icon.
const rust = readFileSync(new URL('../rust/ml_icons.rs', import.meta.url), 'utf8');
for (const n of iconNames) {
  const id = n.toUpperCase().replaceAll('-', '_');
  for (const s of [id, `${id}_SOLID`, `${id}_SOFTCUT`, `${id}_SOFTCUT_ACCENT`, `${id}_BOWLINE`, `${id}_BOWLINE_ACCENT`]) if (!rust.includes(`pub static ${s}: Icon`)) fail.push(`rust: no ${s}`);
  for (const asset of [`ml.${n}`, `ml.${n}.fill`, `ml.${n}.softcut`, `ml.${n}.bowline`]) {
    const svg = new URL(`../swift/MLIcons.xcassets/${asset}.symbolset/${asset}.svg`, import.meta.url);
    if (!existsSync(svg)) { fail.push(`swift: no ${asset}`); continue; }
    const text = readFileSync(svg, 'utf8');
    if (/NaN|undefined/.test(text)) fail.push(`swift ${asset}: broken path`);
    // Every weight needs the same commands, or Xcode cannot interpolate between them.
    const shapes = ['Ultralight', 'Regular', 'Black'].map((w) => text.match(new RegExp(`<g id="${w}-S">(.*?)</g>`))[1].match(/ d="[^"]*"/g).join('').replace(/[^A-Za-z]/g, ''));
    if (new Set(shapes).size !== 1) fail.push(`swift ${asset}: the weights do not match`);
  }
}

if (fail.length) {
  console.error(`${fail.length} problems:\n` + fail.slice(0, 40).join('\n'));
  process.exit(1);
}
console.log(`${pkg.name}@${pkg.version}: ${iconNames.length} icons, ${ML.variants.length} styles, ${Object.keys(legacyNames).length} legacy names. All ${iconNames.length * ML.variants.length} renders passed.`);
