// Builds everything in src/icons, the entry points and svg/ from the masters in masters/.
// Run with `npm run generate`; `npm run build` runs it first.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const core = read('masters/core.json');
const studio = read('masters/studio.json');
const aliases = read('masters/aliases.json');

export const pascal = (name) => name.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
const names = Object.keys(core).sort();

for (const n of Object.keys(studio)) {
  if (!core[n]) throw new Error(`Studio glyph "${n}" has no line master. Every glyph needs one.`);
}
for (const [alias, target] of Object.entries(aliases)) {
  if (!core[target]) throw new Error(`Alias "${alias}" points to "${target}", which does not exist.`);
}

// ---------- React sources ----------
const srcIcons = join(root, 'src/icons');
rmSync(srcIcons, { recursive: true, force: true });
mkdirSync(srcIcons, { recursive: true });

for (const n of names) {
  const P = pascal(n);
  const data = { name: n, core: core[n], ...(studio[n] ? { studio: studio[n] } : {}) };
  writeFileSync(
    join(srcIcons, `${P}.ts`),
    `// Generated from masters/. Do not edit by hand.\nimport { createIcon } from '../createIcon';\n\n` +
      `export const ${P} = /* @__PURE__ */ createIcon('${P}', ${JSON.stringify(data)} as const);\nexport default ${P};\n`
  );
}

const header = '// Generated from masters/. Do not edit by hand.\n';
writeFileSync(
  join(root, 'src/index.ts'),
  header +
    `export { createIcon, coreVariants, studioVariants } from './createIcon';\n` +
    `export type { IconProps, IconComponent, IconVariant, CoreVariant, StudioVariant, GlyphData } from './types';\n` +
    `/** Kept so code typed with lucide's name still compiles. */\nexport type { IconComponent as LucideIcon } from './types';\n\n` +
    names.map((n) => `export { ${pascal(n)} } from './icons/${pascal(n)}';`).join('\n') +
    '\n'
);

writeFileSync(
  join(root, 'src/registry.ts'),
  header +
    `import type { IconComponent } from './types';\n` +
    names.map((n) => `import { ${pascal(n)} } from './icons/${pascal(n)}';`).join('\n') +
    `\n\n/** Every icon by component name, like lucide's \`icons\` export. Importing this loads the whole set. */\n` +
    `export const icons: Record<string, IconComponent> = {\n${names.map((n) => `  ${pascal(n)},`).join('\n')}\n};\n\n` +
    `/** Every icon name, in kebab case. */\nexport const iconNames: readonly string[] = ${JSON.stringify(names)};\n\n` +
    `/** Names that have Block, Extrude, Pixel and Tile masters. */\nexport const studioIconNames: readonly string[] = ${JSON.stringify(Object.keys(studio).sort())};\n\n` +
    `/** Old Lucide and Font Awesome names, mapped to ML Icons names. */\nexport const legacyNames: Readonly<Record<string, string>> = ${JSON.stringify(aliases, null, 1)};\n\n` +
    `const kebab = (s: string) => s.replace(/^fa(?=[A-Z])/, '').replace(/Icon$/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();\n\n` +
    `/**\n * Finds an icon from a stored string: an ML name in any case, or an old Lucide or Font Awesome name.\n` +
    ` * Unknown names return the fallback, FileText by default.\n */\n` +
    `export function resolveIcon(name: string | null | undefined, fallback: IconComponent = FileText): IconComponent {\n` +
    `  if (!name) return fallback;\n` +
    `  const direct = icons[name] ?? icons[name.replace(/Icon$/, '')];\n  if (direct) return direct;\n` +
    `  const legacy = legacyNames[name];\n  if (legacy) return icons[legacy.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('')];\n` +
    `  const k = kebab(name);\n  const byKebab = icons[k.split('-').map((w) => (w ? w[0].toUpperCase() + w.slice(1) : '')).join('')];\n` +
    `  return byKebab ?? fallback;\n}\n`
);

const isIdent = (s) => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(s);
const aliasEntry = (filter, note) => {
  const lines = Object.entries(aliases)
    .filter(([a]) => isIdent(a) && filter(a))
    .map(([a, t]) => `export { ${pascal(t)} as ${a} } from './icons/${pascal(t)}';`);
  return header + `// ${note}\n` + `export type { IconComponent as LucideIcon, IconProps } from './types';\n` + lines.join('\n') + '\n';
};
writeFileSync(join(root, 'src/lucide.ts'), aliasEntry((a) => !/^fa[A-Z]/.test(a), 'Lucide names, each pointing at its ML Icons glyph. Swap the import path and keep your code.'));
writeFileSync(join(root, 'src/fontawesome.ts'), aliasEntry((a) => /^fa[A-Z]/.test(a), 'Font Awesome names as ML Icons components. Render them directly: <faXmark /> rather than <FontAwesomeIcon icon={faXmark} />.'));

// ---------- Static SVGs ----------
const esc = (s) => s.replace(/"/g, '&quot;');
const svgOpen = (extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"${extra}>`;

export function coreSvg(n, v, accent = '#FF5A36') {
  const [d, f] = core[n];
  const sharp = v === 'sharp';
  const sw = v === 'layered' ? 2.25 : 2;
  const st = `stroke-width="${sw}" stroke-linecap="${sharp ? 'square' : 'round'}" stroke-linejoin="${sharp ? 'miter' : 'round'}"`;
  let body = '';
  if (v === 'layered') body += `<g transform="${LAYER}">${f ? `<path d="${esc(f)}" fill="${accent}"/>` : `<path d="${esc(d)}" stroke="${accent}" ${st}/>`}</g>`;
  if (v === 'duotone' && f) body += `<path d="${esc(f)}" fill="currentColor" fill-opacity="0.28"/>`;
  if (v === 'tint' && f) body += `<path d="${esc(f)}" fill="${accent}"/>`;
  body += `<path d="${esc(d)}" stroke="currentColor" ${st}/>`;
  return svgOpen(v === 'layered' ? ' overflow="visible"' : '') + body + '</svg>';
}
const LAYER = 'translate(1.75 1.75)';

export function studioSvg(n, v, accent = '#FF5A36', id = 'm') {
  const s = studio[n];
  if (v === 'pixel') {
    return svgOpen(' shape-rendering="crispEdges"') + `<path d="${s.p[0]}" fill="currentColor"/>` + (s.p[1] ? `<path d="${s.p[1]}" fill="${accent}"/>` : '') + '</svg>';
  }
  const mask =
    `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32"><path d="${s.s}" fill="#fff"/>` +
    (s.kf ? `<path d="${s.kf}" fill="#000"/>` : '') +
    (s.k ? `<path d="${s.k}" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` : '') +
    `</mask></defs>`;
  const shape = (fill) => `<rect x="-4" y="-4" width="32" height="32" fill="${fill}" mask="url(#${id})"/>`;
  let body = mask;
  if (v === 'tile') {
    body += `<rect width="24" height="24" rx="6.5" fill="${accent}"/><g transform="translate(4.8 4.8) scale(0.6)">${shape('#fff')}${s.a ? `<path d="${s.a}" fill="#fff" fill-opacity="0.6"/>` : ''}</g>`;
  } else if (v === 'extrude') {
    body += '<g transform="translate(-1.2 -1.2)">';
    for (const o of [2.4, 1.8, 1.2, 0.6]) body += `<g transform="translate(${o} ${o})">${shape('currentColor')}${s.a ? `<path d="${s.a}" fill="currentColor"/>` : ''}</g>`;
    body += shape(accent) + (s.a ? `<path d="${s.a}" fill="${accent}"/><path d="${s.a}" fill="#fff" fill-opacity="0.45"/>` : '') + '</g>';
  } else {
    body += shape('currentColor') + (s.a ? `<path d="${s.a}" fill="${accent}"/>` : '');
  }
  return svgOpen(' overflow="visible"') + body + '</svg>';
}

const svgDir = join(root, 'svg');
rmSync(svgDir, { recursive: true, force: true });
let count = 0;
for (const v of ['line', 'sharp', 'duotone', 'tint', 'layered']) {
  mkdirSync(join(svgDir, v), { recursive: true });
  for (const n of names) { writeFileSync(join(svgDir, v, `${n}.svg`), coreSvg(n, v) + '\n'); count++; }
}
for (const v of ['block', 'extrude', 'pixel', 'tile']) {
  mkdirSync(join(svgDir, v), { recursive: true });
  for (const n of Object.keys(studio).sort()) { writeFileSync(join(svgDir, v, `${n}.svg`), studioSvg(n, v, '#FF5A36', `ml-${n}`) + '\n'); count++; }
}

// ---------- Preview sheet for the README ----------
const sample = ['shield-check', 'file-text', 'calendar', 'users', 'database', 'bell', 'folder', 'lock', 'chart-pie', 'sparkles', 'search', 'settings'];
const rows = [
  ['line', '#09080F', '#09080F'], ['sharp', '#09080F', '#09080F'], ['duotone', '#1F3A8A', '#1F3A8A'],
  ['tint', '#09080F', '#FF5A36'], ['layered', '#09080F', '#8B7CFF'],
  ['block', '#09080F', '#FF5A36'], ['extrude', '#3A2C86', '#8B7CFF'], ['pixel', '#09080F', '#E5484D'], ['tile', '#FFFFFF', '#3E63DD']
];
let sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${100 + sample.length * 56}" height="${32 + rows.length * 56}" viewBox="0 0 ${100 + sample.length * 56} ${32 + rows.length * 56}"><rect width="100%" height="100%" rx="16" fill="#F2F0EA"/>`;
rows.forEach(([v, ink, acc], r) => {
  const y = 16 + r * 56;
  sheet += `<text x="20" y="${y + 21}" font-family="ui-monospace, monospace" font-size="12" fill="#3D3A46">${v}</text>`;
  sample.forEach((n, i) => {
    const raw = studio[n] && ['block', 'extrude', 'pixel', 'tile'].includes(v) ? studioSvg(n, v, acc, `p${r}-${i}`) : coreSvg(n, v, acc);
    const inner = raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    sheet += `<g transform="translate(${100 + i * 56} ${y}) scale(1.33)" fill="none" color="${ink}" style="color:${ink}">${inner}</g>`;
  });
});
sheet += '</svg>\n';
mkdirSync(join(root, 'docs'), { recursive: true });
writeFileSync(join(root, 'docs/preview.svg'), sheet);

console.log(`ML Icons: ${names.length} glyphs, ${Object.keys(studio).length} with studio masters, ${Object.keys(aliases).length} legacy names, ${count} SVG files.`);
