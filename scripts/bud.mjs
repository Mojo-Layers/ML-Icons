// The Bud family: Bowline and Soft Cut. Shapes to draw them with, and the step that flattens a
// drawing to two filled paths, ink and accent. Every outline bends the way Bud, the mascot, does:
// tight corners on the left, a full bowl on the right.
import svgpath from 'svgpath';
import { ck, path, winding } from './geometry.mjs';
export { R, Ci, Cap, Chain, Arc, Star } from './shapes.mjs';

const f = (n) => String(Math.round(n * 100) / 100);

/** Bud's outline. `rl` is the tight left corner, `bw` how far the right bowl reaches in. */
export function D(x, y, w, h, rl = 2.4, bw) {
  rl = Math.min(rl, w / 3, h / 3);
  const bh = h / 2;
  bw ??= Math.min(h / 2, w - rl);
  const s = x + w - bw, r = x + w, k = rl * 0.45;
  return `M${f(x + rl)} ${f(y)}H${f(s)}C${f(s + 0.62 * bw)} ${f(y)} ${f(r)} ${f(y + 0.43 * bh)} ${f(r)} ${f(y + bh)}` +
    `C${f(r)} ${f(y + h - 0.43 * bh)} ${f(s + 0.62 * bw)} ${f(y + h)} ${f(s)} ${f(y + h)}H${f(x + rl)}` +
    `C${f(x + k)} ${f(y + h)} ${f(x)} ${f(y + h - k)} ${f(x)} ${f(y + h - rl)}V${f(y + rl)}C${f(x)} ${f(y + k)} ${f(x + k)} ${f(y)} ${f(x + rl)} ${f(y)}Z`;
}
/** A chat bubble: round, with the speaker's corner drawn in at the bottom left. */
export function Bub(x, y, w, h, t = 1.1, r = 4.2) {
  r = Math.min(r, h / 2);
  const bw = Math.min(h / 2, w - r), s = x + w - bw;
  return `M${f(x + r)} ${f(y)}H${f(s)}C${f(s + 0.62 * bw)} ${f(y)} ${f(x + w)} ${f(y + 0.21 * h)} ${f(x + w)} ${f(y + h / 2)}` +
    `C${f(x + w)} ${f(y + 0.79 * h)} ${f(s + 0.62 * bw)} ${f(y + h)} ${f(s)} ${f(y + h)}H${f(x + t)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - t)}` +
    `V${f(y + r)}C${f(x)} ${f(y + r * 0.45)} ${f(x + r * 0.45)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
}
/** A closed polygon. */
export const P = (...p) => 'M' + p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';

const empty = () => new ck.Path();
const clone = (p) => p.copy();
const join = (a, b, op = ck.PathOp.Union) => {
  if (!a.op(b, op)) throw new Error('path operation failed');
  return a;
};
const fill = (d) => {
  const out = empty();
  // One subpath at a time, so overlapping pieces add up whichever way they were drawn.
  for (const part of d ? d.split(/(?=M)/).filter(Boolean) : []) {
    const p = path(part);
    p.simplify();
    join(out, p);
  }
  return out;
};
const stroke = (d, width) => {
  const out = empty();
  for (const part of d ? d.split(/(?=M)/).filter(Boolean) : []) {
    // A lone point (M x y h.01) is a dot the width of the stroke.
    const p = path(part).stroke({ width, cap: ck.StrokeCap.Round, join: ck.StrokeJoin.Round, precision: 8 });
    if (p) join(out, p);
  }
  return out;
};
const grow = (p, by) => {
  if (p.isEmpty()) return p;
  const edge = clone(p).stroke({ width: by * 2, join: ck.StrokeJoin.Round, cap: ck.StrokeCap.Round, precision: 8 });
  return join(edge, p);
};
const out = (p) => (p.isEmpty() ? '' : svgpath(winding(p.toSVGString())).abs().round(2).toString());

/**
 * One drawing to [ink, accent]. Fields:
 *   l ink strokes      s ink solids       k cut strokes      kf cut solids
 *   a accent strokes   f accent solids    b accent behind the ink, parted by a gap
 *   e eyes [x, y, r]   lw aw kw gap: widths, where a style's own do not fit
 */
export function flatten(g, style) {
  const soft = style === 'softcut';
  const lw = g.lw ?? (soft ? 2.8 : 2.2), aw = g.aw ?? (soft ? 2.8 : 2.2), kw = g.kw ?? 2;
  const gap = g.gap ?? (soft ? 1.1 : 0);
  const solid = join(fill(g.s), stroke(g.l, lw));
  const acc = join(fill(g.f), stroke(g.f, g.fw ?? (soft ? 0.8 : 1.2)));
  join(acc, stroke(g.a, aw));
  const ink = clone(solid);
  if (g.kf) join(ink, fill(g.kf), ck.PathOp.Difference);
  if (g.k) join(ink, stroke(g.k, kw), ck.PathOp.Difference);
  if (!acc.isEmpty()) join(ink, grow(clone(acc), gap), ck.PathOp.Difference);
  if (g.b) {
    const back = join(fill(g.b), stroke(g.b, soft ? 0.8 : 1.2));
    const front = join(clone(solid), fill(g.m));
    join(back, grow(front, soft ? 1.3 : 1.2), ck.PathOp.Difference);
    join(back, ink, ck.PathOp.Difference);
    join(acc, back);
  }
  for (const [x, y, r] of g.e ?? []) {
    // Bud's eye: a white (cut) round with the pupil set low and to the right, and its glint.
    const circle = (cx, cy, cr) => path(`M${cx - cr} ${cy}a${cr} ${cr} 0 1 1 ${2 * cr} 0a${cr} ${cr} 0 1 1 ${-2 * cr} 0z`);
    join(ink, circle(x, y, r), ck.PathOp.Difference);
    join(ink, circle(x + r * 0.22, y + r * 0.18, r * 0.54));
    join(ink, circle(x + r * 0.4, y - r * 0.02, r * 0.17), ck.PathOp.Difference);
  }
  return [out(ink), out(acc)];
}
