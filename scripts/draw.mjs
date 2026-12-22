// Merges every batch in masters/batches into the masters, then bakes the drawings that are
// worked out from them: Print (one bead per layer) and Sketch (a pen-drawn copy of the line).
// Run with `npm run draw` after adding or changing a batch. Commit the result.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import svgpath from 'svgpath';
import { Px } from './shapes.mjs';
import { flatten as cut } from './bud.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = (n) => join(root, 'masters', n);
const core = JSON.parse(readFileSync(file('core.json'), 'utf8'));
const studio = JSON.parse(readFileSync(file('studio.json'), 'utf8'));

for (const b of readdirSync(file('batches')).filter((n) => n.endsWith('.mjs')).sort()) {
  const { default: batch } = await import(pathToFileURL(join(file('batches'), b)));
  for (const [name, g] of Object.entries(batch)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`${b}: "${name}" is not kebab case`);
    if (g.line) core[name] = g.line;
    if (!core[name]) throw new Error(`${b}: ${name} has no line master`);
    if (!g.s || !g.px) throw new Error(`${b}: ${name} needs a solid (s) and a pixel (px) master`);
    try { studio[name] = { s: g.s, kf: g.kf ?? '', k: g.k ?? '', a: g.a ?? '', p: Px(g.px) }; }
    catch (e) { throw new Error(`${b}: ${name}: ${e.message}`); }
  }
}

// ---------- helpers ----------
const n1 = (v) => String(Math.round(v * 10) / 10);
const S = 10, PAD = 2, W = (24 + 2 * PAD) * S;
const raster = (body) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="${-PAD} ${-PAD} ${24 + 2 * PAD} ${24 + 2 * PAD}">${body}</svg>`).render().pixels;
const seeded = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };

/** Print: scan the solid master layer by layer and lay one round-ended bead along each run. */
function print(g) {
  const px = raster(
    `<mask id="m" maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32"><path d="${g.s}" fill="#fff"/><path d="${g.kf}" fill="#000"/><path d="${g.k}" fill="none" stroke="#000" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></mask>` +
    `<rect x="-4" y="-4" width="32" height="32" fill="#f00" mask="url(#m)"/><path d="${g.a}" fill="#0f0"/>`);
  const at = (x, y) => { const i = (y * W + x) * 4; return px[i + 3] < 128 ? 0 : px[i + 1] > px[i] ? 2 : 1; };
  let top = W, bottom = 0;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (at(x, y)) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
  const layers = Math.max(1, Math.round((bottom - top) / S / 1.75)), pitch = (bottom - top + 1) / layers;
  const out = ['', '', '']; const half = 0.72;
  for (let l = 0; l < layers; l++) {
    const y = Math.floor(top + (l + 0.5) * pitch), Y = y / S - PAD;
    for (let x = 0, c = at(0, y); x < W; ) {
      let e = x; while (e < W && at(e, y) === c) e++;
      const a = x / S - PAD, b = e / S - PAD;
      if (c && b - a > 0.55) { const p = Math.min(a + half, (a + b) / 2), q = Math.max(b - half, (a + b) / 2); out[c] += q - p < 0.1 ? `M${n1(p)} ${n1(Y)}h.01` : `M${n1(p)} ${n1(Y)}H${n1(q)}`; }
      x = e; if (x < W) c = at(x, y);
    }
  }
  return [out[1], out[2]];
}

/** Sketch: walk the line master, let the pen drift a little, go over it twice, and hatch the fill. */
function flatten(d) {
  const lines = []; let cur, pt = [0, 0], start = [0, 0];
  svgpath(d).abs().unarc().unshort().segments.forEach((s) => {
    const c = s[0];
    if (c === 'M') { cur = [[s[1], s[2]]]; lines.push(cur); pt = start = [s[1], s[2]]; return; }
    let to, f;
    if (c === 'L') { to = [s[1], s[2]]; }
    else if (c === 'H') { to = [s[1], pt[1]]; }
    else if (c === 'V') { to = [pt[0], s[1]]; }
    else if (c === 'Z') { to = start; }
    else if (c === 'C') { const [, a, b, e, g, h, i] = s, p = pt; to = [h, i]; f = (t) => { const u = 1 - t; return [u ** 3 * p[0] + 3 * u * u * t * a + 3 * u * t * t * e + t ** 3 * h, u ** 3 * p[1] + 3 * u * u * t * b + 3 * u * t * t * g + t ** 3 * i]; }; }
    else if (c === 'Q') { const [, a, b, h, i] = s, p = pt; to = [h, i]; f = (t) => { const u = 1 - t; return [u * u * p[0] + 2 * u * t * a + t * t * h, u * u * p[1] + 2 * u * t * b + t * t * i]; }; }
    else throw new Error('Unexpected path command ' + c);
    const L = Math.hypot(to[0] - pt[0], to[1] - pt[1]);
    if (f) { const n = L > 5 ? 2 : 1; for (let k = 1; k <= n; k++) cur.push([...f(k / n), f((k - 0.5) / n)]); } else if (L > 0.05) { if (L > 7) cur.push([(pt[0] + to[0]) / 2, (pt[1] + to[1]) / 2]); cur.push(to); }
    pt = to; if (c === 'Z') { cur = [start]; }
  });
  return lines;
}
function sketch(name, [d, fill]) {
  const rnd = seeded(name), j = (a) => (rnd() - 0.5) * 2 * a;
  const pass = (amp, over) => flatten(d).map((l) => {
    // Drop points closer than 0.6 so small arcs do not turn into scribble.
    const p = l.filter((q, i) => !i || i === l.length - 1 || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 0.6).map(([x, y, m]) => [x + j(amp), y + j(amp), m]);
    if (p.length < 2) return `M${n1(l[0][0])} ${n1(l[0][1])}h.01`;
    if (p.length === 2 && Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) < 1) return `M${n1(l[0][0])} ${n1(l[0][1])}h.01`;
    const e = p.length - 1, dx = p[e][0] - p[e - 1][0], dy = p[e][1] - p[e - 1][1], m = Math.hypot(dx, dy) || 1;
    p[e] = [p[e][0] + (dx / m) * over, p[e][1] + (dy / m) * over, p[e][2]];
    return `M${n1(p[0][0])} ${n1(p[0][1])}` + p.slice(1).map((q, i) => { const o = p[i], mx = (o[0] + q[0]) / 2, my = (o[1] + q[1]) / 2, [cx, cy] = q[2] ? [2 * q[2][0] - mx, 2 * q[2][1] - my] : [mx, my]; return `Q${n1(cx + j(amp))} ${n1(cy + j(amp))} ${n1(q[0])} ${n1(q[1])}`; }).join('');
  }).join('');
  let hatch = '';
  if (fill) {
    const px = raster(`<path d="${fill}" fill="#000"/>`), on = (x, y) => { const X = Math.round((x + PAD) * S), Y = Math.round((y + PAD) * S); return X >= 0 && Y >= 0 && X < W && Y < W && px[(Y * W + X) * 4 + 3] > 127; };
    for (let c = 1; c < 48; c += 2.5) { let a = null; for (let x = -1; x <= 25.1; x += 0.1) { const y = c - x, i = on(x, y); if (i && a === null) a = x; if (!i && a !== null) { if (x - a > 1.4) hatch += `M${n1(a + 0.5 + j(0.3))} ${n1(c - a - 0.5 + j(0.3))}L${n1(x - 0.5 + j(0.3))} ${n1(c - x + 0.5 + j(0.3))}`; a = null; } } }
  }
  return [pass(0.35, 0.5) + pass(0.55, 0.9), hatch];
}

const baked = {};
for (const n of Object.keys(core).sort()) baked[n] = { ...(studio[n] ? { r: print(studio[n]) } : {}), h: sketch(n, core[n]) };
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
const save = (n, o) => writeFileSync(file(n), '{\n' + Object.entries(sorted(o)).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n');
save('core.json', core); save('studio.json', studio); save('baked.json', baked);
console.log(`${Object.keys(core).length} icons, ${Object.keys(studio).length} with solid and pixel masters.`);

// The Bud family: its own drawings, a pair per icon in masters/bud, flattened to ink and accent.
const bud = {};
for (const b of readdirSync(file('bud')).filter((n) => n.endsWith('.mjs')).sort()) {
  const { default: batch } = await import(pathToFileURL(join(file('bud'), b)));
  for (const [name, [bowline, softcut]] of Object.entries(batch)) {
    if (!core[name]) throw new Error(`Bud drawing "${name}" (${b}) has no line master.`);
    if (bud[name]) throw new Error(`"${name}" is drawn twice in masters/bud.`);
    bud[name] = { b: cut(bowline, 'bowline'), s: cut(softcut, 'softcut') };
  }
}
save('bud.json', bud);
console.log(`${Object.keys(bud).length} icons in Bowline and Soft Cut.`);
