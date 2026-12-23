// Builds everything in src/icons, the entry points and svg/ from the masters in masters/.
// Run with `npm run generate`; `npm run build` runs it first.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const core = read('masters/core.json');
const studio = read('masters/studio.json');
const baked = read('masters/baked.json');
const aliases = read('masters/aliases.json');
const bud = read('masters/bud.json');

export const pascal = (name) => name.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
const names = Object.keys(core).sort();

for (const n of Object.keys(studio)) {
  if (!core[n]) throw new Error(`Studio glyph "${n}" has no line master. Every glyph needs one.`);
}
for (const n of names) {
  if (!studio[n]) throw new Error(`"${n}" has no solid and pixel masters. Every icon ships in every style.`);
  if (!baked[n]?.r || !baked[n]?.h) throw new Error(`"${n}" has no Print or Sketch drawing. Run npm run draw.`);
  if (!bud[n]) throw new Error(`"${n}" has no Bowline and Soft Cut drawing in masters/bud. Every icon ships in every style.`);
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
  const data = { name: n, core: core[n], studio: studio[n], print: baked[n].r, sketch: baked[n].h, bowline: bud[n].b, softcut: bud[n].s };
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
    `export { createIcon, variants, coreVariants, studioVariants, workshopVariants, budVariants } from './createIcon';\n` +
    `export type { IconProps, IconComponent, IconVariant, CoreVariant, StudioVariant, WorkshopVariant, BudVariant, GlyphData } from './types';\n` +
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
    `/** Names that have studio masters. Since 0.3 that is every icon. */\nexport const studioIconNames: readonly string[] = ${JSON.stringify(Object.keys(studio).sort())};\n\n` +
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

console.log(`ML Icons: ${names.length} icons, ${Object.keys(aliases).length} legacy names.`);
