// Primitives for drawing masters. Everything is on the 24 x 24 grid and returns SVG path data.
const f = (n) => String(Math.round(n * 100) / 100);
/** Rounded rectangle. */
export const R = (x, y, w, h, r = 0) =>
  r <= 0
    ? `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`
    : `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}v${f(h - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}h${f(-(w - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}v${f(-(h - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}z`;
/** Circle. */
export const Ci = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2 * r)} 0z`;
/** Capsule: a thick line with round ends, from one point to another. */
export const Cap = (x1, y1, x2, y2, r) => {
  const L = Math.hypot(x2 - x1, y2 - y1), nx = (-(y2 - y1) / L) * r, ny = ((x2 - x1) / L) * r;
  return `M${f(x1 - nx)} ${f(y1 - ny)}L${f(x2 - nx)} ${f(y2 - ny)}A${f(r)} ${f(r)} 0 0 1 ${f(x2 + nx)} ${f(y2 + ny)}L${f(x1 + nx)} ${f(y1 + ny)}A${f(r)} ${f(r)} 0 0 1 ${f(x1 - nx)} ${f(y1 - ny)}z`;
};
/** Capsules through a list of points. */
export const Chain = (r, ...p) => p.slice(1).map((q, i) => Cap(...p[i], ...q, r)).join('');
/** Rectangle turned by deg around its centre. */
export const Rot = (cx, cy, w, h, deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return 'M' + [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => `${f(cx + (x * c - y * s) / 2)} ${f(cy + (x * s + y * c) / 2)}`).join('L') + 'z';
};
/** Star or burst: n points, outer radius Ro, inner radius Ri. */
export const Star = (cx, cy, Ro, Ri, n = 5) =>
  'M' + Array.from({ length: 2 * n }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? Ri : Ro;
    return `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`;
  }).join('L') + 'z';
/** Band of a ring between radii r1 and r2, from a0 to a1 degrees (0 is right, -90 is up). */
export const Arc = (cx, cy, r1, r2, a0, a1) => {
  const p = (r, d) => `${f(cx + r * Math.cos((d * Math.PI) / 180))} ${f(cy + r * Math.sin((d * Math.PI) / 180))}`;
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${p(r2, a0)}A${f(r2)} ${f(r2)} 0 ${big} 1 ${p(r2, a1)}L${p(r1, a1)}A${f(r1)} ${f(r1)} 0 ${big} 0 ${p(r1, a0)}z`;
};
/** Pixel master from rows split by "/". "#" is ink, "o" is accent, "." is empty. At most 12 x 12. */
export const Px = (rows) => {
  rows = rows.split('/');
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  if (w > 12 || h > 12) throw new Error(`Pixel master is ${w} x ${h}; the grid is 12 x 12`);
  const ox = Math.floor((12 - w) / 2), oy = Math.floor((12 - h) / 2), out = { '#': '', o: '' };
  rows.forEach((r, y) => { for (const m of r.matchAll(/#+|o+/g)) out[m[0][0]] += `M${(ox + m.index) * 2} ${(oy + y) * 2}h${m[0].length * 2}v2h${-m[0].length * 2}z`; });
  return [out['#'], out.o];
};
/** Shared silhouettes. */
export const DOC = 'M6 1.5h8l6.5 6.5v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 20V4A2.5 2.5 0 0 1 6 1.5z';
export const FOLD = 'M14 1.5l6.5 6.5H16a2 2 0 0 1-2-2z';
export const SHIELD = 'M12 1.5c2.4 1.8 5.3 2.6 8.3 2.6a.9.9 0 0 1 .9.9V12c0 5.2-3.6 8.8-8.9 10.5a1 1 0 0 1-.6 0C6.4 20.8 2.8 17.2 2.8 12V5a.9.9 0 0 1 .9-.9c3 0 5.9-.8 8.3-2.6z';
