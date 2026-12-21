// Renders every icon in every style and checks the aliases. Run after `npm run build`.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import * as ML from '../dist/index.js';
import { icons, iconNames, studioIconNames, legacyNames, resolveIcon } from '../dist/registry.js';
import * as Lucide from '../dist/lucide.js';
import * as FA from '../dist/fontawesome.js';

const fail = [];
const core = ['line', 'sharp', 'duotone', 'tint', 'layered'];
const studio = ['block', 'extrude', 'pixel', 'tile'];

for (const [name, Icon] of Object.entries(icons)) {
  for (const variant of [...core, ...studio]) {
    try {
      const html = renderToStaticMarkup(createElement(Icon, { variant, size: 16 }));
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
if (fail.length) {
  console.error(`${fail.length} problems:\n` + fail.slice(0, 40).join('\n'));
  process.exit(1);
}
console.log(`${pkg.name}@${pkg.version}: ${iconNames.length} icons, ${studioIconNames.length} in studio styles, ${Object.keys(legacyNames).length} legacy names. All ${iconNames.length * 9} renders passed.`);
