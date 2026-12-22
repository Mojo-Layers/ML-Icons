// Writes the native exports from the masters: rust/ml_icons.rs (for Rust UIs that draw SVG bodies,
// such as Rune) and swift/ (custom SF Symbol templates in an asset catalogue, with a Swift index).
// Runs at the end of `npm run build`.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import svgpath from 'svgpath';
import { ck, path, stroked, winding } from './geometry.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const core = read('masters/core.json');
const studio = read('masters/studio.json');
const bud = read('masters/bud.json');
const names = Object.keys(core).sort();
const BUD = { bowline: 'b', softcut: 's' };

const n2 = (v) => String(Math.round(v * 100) / 100);

// ---------- Solid: the Block drawing flattened to one filled path (no masks) ----------
/**
 * The solid drawing: the Block drawing with its cut-outs removed, as one path with no masks.
 * The accent part is set into it behind a thin gap, so it still reads in one colour.
 */
export function solidPath(name) {
  const g = studio[name];
  const out = path(g.s);
  const cut = (p) => { if (p && !out.op(p, ck.PathOp.Difference)) throw new Error(`${name}: could not cut`); };
  if (g.kf) cut(path(g.kf));
  if (g.k) cut(stroked(g.k, 1.8));
  if (g.a) {
    const accent = path(g.a);
    // How much of the accent is painted straight onto ink, and how big it is.
    const [x0, y0, x1, y1] = accent.computeTightBounds();
    let inside = 0, inked = 0;
    for (let x = x0 + 0.1; x < x1; x += 0.25)
      for (let y = y0 + 0.1; y < y1; y += 0.25)
        if (accent.contains(x, y)) { inside++; if (out.contains(x, y)) inked++; }
    if (inked > inside * 0.9) {
      // It would vanish in one colour: knock a small part out, ring a large one.
      if ((x1 - x0) * (y1 - y0) < 30) cut(accent);
      else {
        const halo = stroked(g.a, 2.2);
        halo.op(accent, ck.PathOp.Union);
        cut(halo);
        out.op(accent, ck.PathOp.Union);
      }
    } else if (!out.op(accent, ck.PathOp.Union)) throw new Error(`${name}: could not add the accent`);
  }
  return winding(out.toSVGString());
}
// ---------- Line: the stroke drawn as overlapping capsules ----------
// Every weight of an SF Symbol must have the same points in the same order, which a general
// stroker does not promise. A chain of capsules does, and fills to the same round stroke.
function subpaths(d) {
  const out = [];
  let cur, pt = [0, 0], start = [0, 0];
  const curve = (at) => {
    // Chord count from how far the curve turns, so it is the same for every stroke width.
    const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    const s = [0, 0.02, 0.5, 0.52, 0.98, 1].map(at);
    const turn = (a, b) => Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
    const bend = turn(dir(s[0], s[1]), dir(s[2], s[3])) + turn(dir(s[2], s[3]), dir(s[4], s[5]));
    const n = Math.max(1, Math.min(12, Math.ceil(bend / (Math.PI / 12))));
    for (let i = 1; i <= n; i++) cur.push(at(i / n));
  };
  svgpath(d).abs().unarc().unshort().segments.forEach((s) => {
    const c = s[0];
    if (c === 'M') { cur = [[s[1], s[2]]]; out.push(cur); pt = start = [s[1], s[2]]; return; }
    let to;
    if (c === 'C') {
      const p = pt, [, a, b, e, f, x, y] = s;
      to = [x, y];
      curve((t) => { const u = 1 - t; return [u ** 3 * p[0] + 3 * u * u * t * a + 3 * u * t * t * e + t ** 3 * x, u ** 3 * p[1] + 3 * u * u * t * b + 3 * u * t * t * f + t ** 3 * y]; });
    } else if (c === 'Q') {
      const p = pt, [, a, b, x, y] = s;
      to = [x, y];
      curve((t) => { const u = 1 - t; return [u * u * p[0] + 2 * u * t * a + t * t * x, u * u * p[1] + 2 * u * t * b + t * t * y]; });
    } else {
      to = c === 'L' ? [s[1], s[2]] : c === 'H' ? [s[1], pt[1]] : c === 'V' ? [pt[0], s[1]] : start;
      if (c !== 'Z' || Math.hypot(to[0] - pt[0], to[1] - pt[1]) > 0.01) cur.push(to);
    }
    pt = to;
    if (c === 'Z') cur = [start];
  });
  return out.filter((l) => l.length > 1);
}

function capsule([ax, ay], [bx, by], r, X, Y) {
  const len = Math.hypot(bx - ax, by - ay);
  const [dx, dy] = len < 0.02 ? [1, 0] : [(bx - ax) / len, (by - ay) / len];
  const nx = -dy, ny = dx, k = 0.5523;
  const at = (x, y) => `${n2(X(x))} ${n2(Y(y))}`;
  /** A half circle around c, from side u through forward v to side -u, as two cubics. */
  const half = (cx, cy, ux, uy, vx, vy) =>
    `C${at(cx + r * (ux + k * vx), cy + r * (uy + k * vy))} ${at(cx + r * (vx + k * ux), cy + r * (vy + k * uy))} ${at(cx + r * vx, cy + r * vy)}` +
    `C${at(cx + r * (vx - k * ux), cy + r * (vy - k * uy))} ${at(cx + r * (-ux + k * vx), cy + r * (-uy + k * vy))} ${at(cx - r * ux, cy - r * uy)}`;
  return `M${at(ax + r * nx, ay + r * ny)}L${at(bx + r * nx, by + r * ny)}${half(bx, by, nx, ny, dx, dy)}L${at(ax - r * nx, ay - r * ny)}${half(ax, ay, -nx, -ny, -dx, -dy)}Z`;
}

/**
 * Which whole lines of an icon belong to its accent part, the one that does the job: those lying
 * on the solid drawing's accent. Returns [primary, secondary] lists of point runs.
 */
export function layers(name) {
  const lines = subpaths(core[name][0]);
  const a = studio[name].a;
  if (!a) return [lines, []];
  const zone = stroked(a, 2.6);
  zone.op(path(a), ck.PathOp.Union);
  const on = (l) => {
    const pts = l.slice(1).flatMap((q, i) => [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => [l[i][0] + (q[0] - l[i][0]) * t, l[i][1] + (q[1] - l[i][1]) * t]));
    return pts.filter(([x, y]) => zone.contains(x, y)).length / pts.length > 0.85;
  };
  const accent = lines.filter(on);
  if (!accent.length || accent.length === lines.length) return [lines, []];
  return [lines.filter((l) => !accent.includes(l)), accent];
}

// ---------- Rust ----------
const constant = (n) => n.toUpperCase().replaceAll('-', '_');
const lineBody = (d) => `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g>`;
const filled = (d) => `<path fill="currentColor" d="${d}"/>`;

function rust() {
  const solids = Object.fromEntries(names.map((n) => [n, solidPath(n)]));
  const one = (id, name, body) => `pub static ${id}: Icon = Icon { name: "${name}", view: 24.0, body: r#"${body}"# };\n`;
  let out =
    '// Generated by ML Icons (scripts/native.mjs). Do not edit by hand.\n' +
    '//\n// NAME is the line drawing, NAME_SOLID the solid one (selected states), NAME_FILL the inner shape\n' +
    '// of the line drawing, for laying an accent colour behind it (the tint style). NAME_BOWLINE and\n' +
    '// NAME_SOFTCUT are the ink layers of the Bud family, each with a NAME_..._ACCENT layer to draw over it.\n\n' +
    '#![allow(dead_code)]\n\nuse rune::Icon;\n\n';
  for (const n of names) {
    const [d, f] = core[n];
    out += one(constant(n), `ml-${n}`, lineBody(d)) + one(`${constant(n)}_SOLID`, `ml-${n}-solid`, filled(solids[n]));
    if (f) out += one(`${constant(n)}_FILL`, `ml-${n}-fill`, filled(f));
    for (const [style, key] of Object.entries(BUD)) {
      const [ink, accent] = bud[n][key];
      const id = `${constant(n)}_${style.toUpperCase()}`;
      // An Icon is painted in one colour, so the two layers come apart: draw one over the other.
      out += one(id, `ml-${n}-${style}`, ink ? filled(ink) : '') + one(`${id}_ACCENT`, `ml-${n}-${style}-accent`, accent ? filled(accent) : '');
    }
  }
  for (const [fn, suffix, doc] of [['named', '', 'The line drawing'], ['solid', '_SOLID', 'The solid drawing']]) {
    out += `\n/// ${doc} for an ML Icons name such as "shield-check".\npub fn ${fn}(name: &str) -> Option<&'static Icon> {\n    Some(match name {\n`;
    out += names.map((n) => `        "${n}" => &${constant(n)}${suffix},\n`).join('');
    out += '        _ => return None,\n    })\n}\n';
  }
  for (const style of Object.keys(BUD)) {
    out += `\n/// The ${style} drawing for an ML Icons name: [ink, accent], to be painted one over the other.\npub fn ${style}(name: &str) -> Option<[&'static Icon; 2]> {\n    Some(match name {\n`;
    out += names.map((n) => `        "${n}" => [&${constant(n)}_${style.toUpperCase()}, &${constant(n)}_${style.toUpperCase()}_ACCENT],\n`).join('');
    out += '        _ => return None,\n    })\n}\n';
  }
  mkdirSync(join(root, 'rust'), { recursive: true });
  writeFileSync(join(root, 'rust/ml_icons.rs'), out);
  return solids;
}

// ---------- SF Symbols ----------
// Template units: the small scale's cap height is 70.459. A 24-unit ML icon is 4.3 template units
// per unit, centred on the middle of the cap height, so 2 units of stroke weigh like SF Regular.
const SCALE = 4.3, CAP = 70.459, MARGIN = 1;
const BASE = { S: 696, M: 1126, L: 1556 };
const WEIGHTS = { Ultralight: [559, 0.7], Regular: [1449, 2], Black: [2933, 3.5] };

function template(name, layersFor) {
  const X = (x0) => (x) => x0 + (x - MARGIN) * SCALE;
  const Y = (y) => BASE.S - CAP / 2 + (y - 12) * SCALE;
  let guides = '';
  for (const [s, y] of Object.entries(BASE)) {
    guides += `<line id="Baseline-${s}" x1="263" x2="3036" y1="${y}" y2="${y}" stroke="#27AAE1" stroke-width="0.5"/>`;
    guides += `<line id="Capline-${s}" x1="263" x2="3036" y1="${n2(y - CAP)}" y2="${n2(y - CAP)}" stroke="#27AAE1" stroke-width="0.5"/>`;
  }
  let symbols = '';
  for (const [weight, [x0, width]] of Object.entries(WEIGHTS)) {
    const right = x0 + (24 - 2 * MARGIN) * SCALE;
    for (const [side, x] of [['left', x0], ['right', right]])
      guides += `<line id="${side}-margin-${weight}-S" x1="${n2(x)}" x2="${n2(x)}" y1="600.785" y2="720.121" stroke="#00AEEF" stroke-width="0.5"/>`;
    const parts = layersFor(width, X(x0), Y);
    symbols += `<g id="${weight}-S">` + parts.map((d, i) =>
      `<path class="monochrome-${i} multicolor-${i}:tintColor hierarchical-${i}:${i ? 'secondary' : 'primary'} SFSymbolsPreviewWireframe" d="${d}"/>`
    ).join('') + '</g>';
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<!--Generated by ML Icons (scripts/native.mjs): ${name}-->
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="3300" height="2200">
<g id="Notes"><text id="template-version" transform="matrix(1 0 0 1 3036 1933)" style="text-anchor:end">Template v.3.0</text></g>
<g id="Guides">${guides}</g>
<g id="Symbols">${symbols}</g>
</svg>
`;
}

const lineTemplate = (name) => {
  const parts = layers(name).filter((l) => l.length);
  return template(name, (width, X, Y) =>
    parts.map((lines) => lines.map((l) => l.slice(1).map((q, i) => capsule(l[i], q, width / 2, X, Y)).join('')).join('')));
};
/** Solid symbols keep one shape at every weight. */
const solidTemplate = (name, d) =>
  template(name, (_w, X, Y) => [svgpath(d).abs().unarc().scale(SCALE).translate(X(0), Y(0)).round(2).toString()]);

function swift(solids) {
  const dir = join(root, 'swift/MLIcons.xcassets');
  rmSync(dir, { recursive: true, force: true });
  const info = { author: 'xcode', version: 1 };
  const json = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
  mkdirSync(dir, { recursive: true });
  json(join(dir, 'Contents.json'), { info });
  const set = (asset, svg) => {
    const d = join(dir, `${asset}.symbolset`);
    mkdirSync(d);
    json(join(d, 'Contents.json'), { info, symbols: [{ filename: `${asset}.svg`, idiom: 'universal' }] });
    writeFileSync(join(d, `${asset}.svg`), svg);
  };
  for (const n of names) {
    set(`ml.${n}`, lineTemplate(n));
    set(`ml.${n}.fill`, solidTemplate(n, solids[n]));
    // The Bud family keeps one shape at every weight, in two layers: ink, then accent.
    for (const [style, key] of Object.entries(BUD)) {
      const layersOf = bud[n][key].filter(Boolean);
      set(`ml.${n}.${style}`, template(n, (_w, X, Y) => layersOf.map((d) => svgpath(d).abs().unarc().scale(SCALE).translate(X(0), Y(0)).round(2).toString())));
    }
  }
  const camel = (n) => n.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const word = (n) => (['repeat', 'switch', 'case', 'default', 'import', 'return', 'public', 'private'].includes(n) ? `\`${n}\`` : n);
  writeFileSync(join(root, 'swift/MLIcons.swift'),
    '// Generated by ML Icons (scripts/native.mjs). Do not edit by hand.\nimport SwiftUI\n\n' +
    '/// Every ML Icons glyph as a custom symbol in MLIcons.xcassets. The raw value is the asset\n' +
    '/// name, so it also works where a symbol name is expected: `Image(MLIcon.search.rawValue)`.\n' +
    'enum MLIcon: String, CaseIterable, Sendable {\n' +
    names.map((n) => `    case ${word(camel(n))} = "ml.${n}"\n`).join('') +
    '\n    /// The solid drawing, for selected states.\n    var filled: String { rawValue + ".fill" }\n' +
    '    /// Soft Cut, from the Bud family: two layers, for `.symbolRenderingMode(.palette)`.\n    var softcut: String { rawValue + ".softcut" }\n    var softcutImage: Image { Image(decorative: softcut) }\n' +
    '    /// Bowline, from the Bud family.\n    var bowline: String { rawValue + ".bowline" }\n    var bowlineImage: Image { Image(decorative: bowline) }\n' +
    '    var image: Image { Image(decorative: rawValue) }\n    var fillImage: Image { Image(decorative: filled) }\n}\n\n' +
    'extension Label where Title == Text, Icon == Image {\n' +
    '    init(_ title: LocalizedStringKey, ml icon: MLIcon) { self.init(title, image: icon.rawValue) }\n' +
    '    @_disfavoredOverload\n    init<S: StringProtocol>(_ title: S, ml icon: MLIcon) { self.init(title, image: icon.rawValue) }\n}\n\n' +
    'extension Image {\n    /// A custom symbol has no spoken name of its own (SwiftUI would read the asset name), so this one is silent:\n' +
    '    /// give the button or view around it an `accessibilityLabel`.\n' +
    '    init(ml icon: MLIcon) { self.init(decorative: icon.rawValue) }\n}\n');
}

const solids = rust();
swift(solids);
console.log(`Native: ${names.length} icons to rust/ml_icons.rs and swift/MLIcons.xcassets.`);

// ---------- Plain path data, for UIs without React: `@mojolayers/icons/paths` ----------
{
  const pascal = (n) => n.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  mkdirSync(join(root, 'dist'), { recursive: true });
  writeFileSync(join(root, 'dist/paths.js'), '// Generated by scripts/native.mjs.\n' +
    names.map((n) => `export const ${pascal(n)} = /* @__PURE__ */ Object.freeze(${JSON.stringify([core[n][0], core[n][1], solids[n]])});\n`).join(''));
  writeFileSync(join(root, 'dist/paths.d.ts'), '// Generated by scripts/native.mjs.\n' +
    '/** 24-grid path data: the line drawing (stroke it, 2 wide, round), its inner shape for tinting (may be empty), and the solid drawing (fill it). */\n' +
    'export type IconPaths = readonly [line: string, fill: string, solid: string];\n' +
    names.map((n) => `export declare const ${pascal(n)}: IconPaths;\n`).join(''));
}

// The Bud family for UIs without React: `@mojolayers/icons/paths/softcut` and `/paths/bowline`.
for (const [style, key] of Object.entries(BUD)) {
  const pascal = (n) => n.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  writeFileSync(join(root, `dist/paths-${style}.js`), '// Generated by scripts/native.mjs.\n' +
    names.map((n) => `export const ${pascal(n)} = /* @__PURE__ */ Object.freeze(${JSON.stringify(bud[n][key])});\n`).join(''));
  writeFileSync(join(root, `dist/paths-${style}.d.ts`), '// Generated by scripts/native.mjs.\n' +
    '/** 24-grid path data, both filled: the ink, and the accent drawn over it. Either may be empty. */\n' +
    'export type BudPaths = readonly [ink: string, accent: string];\n' +
    names.map((n) => `export declare const ${pascal(n)}: BudPaths;\n`).join(''));
}
