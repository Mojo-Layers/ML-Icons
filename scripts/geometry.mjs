// Path work shared by draw.mjs and native.mjs: CanvasKit paths in, plain nonzero path data out.
import svgpath from 'svgpath';
import CanvasKitInit from 'canvaskit-wasm';

export const ck = await CanvasKitInit();
const n2 = (v) => String(Math.round(v * 100) / 100);

export const path = (d) => ck.Path.MakeFromSVGString(d) ?? (() => { throw new Error(`Bad path: ${d}`); })();
export const stroked = (d, width) => path(d).stroke({ width, cap: ck.StrokeCap.Round, join: ck.StrokeJoin.Round, precision: 4 });

/**
 * Path operations leave contours that do not overlap but may rely on even-odd filling. SF Symbols
 * fill nonzero, so turn each contour by how deeply it is nested: outlines one way, holes the other.
 */
export function winding(d) {
  const contours = [];
  let cur, pt;
  for (const s of svgpath(d).abs().unarc().unshort().segments) {
    const c = s[0];
    if (c === 'M') { pt = [s[1], s[2]]; cur = { start: pt, segs: [] }; contours.push(cur); continue; }
    if (c === 'Z') continue;
    const nums = c === 'H' ? [s[1], pt[1]] : c === 'V' ? [pt[0], s[1]] : s.slice(1);
    const points = [];
    for (let i = 0; i < nums.length; i += 2) points.push([nums[i], nums[i + 1]]);
    cur.segs.push({ c: c === 'H' || c === 'V' ? 'L' : c, from: pt, points });
    pt = points.at(-1);
  }
  const at = ([x, y]) => `${n2(x)} ${n2(y)}`;
  const forward = (k) => `M${at(k.start)}` + k.segs.map((g) => g.c + g.points.map(at).join(' ')).join('') + 'Z';
  const backward = (k) => `M${at(k.segs.at(-1).points.at(-1))}` + [...k.segs].reverse().map((g) => g.c + [...g.points.slice(0, -1).reverse(), g.from].map(at).join(' ')).join('') + 'Z';
  const real = contours.filter((k) => k.segs.length);
  const shapes = real.map((k) => path(forward(k)));
  return real.map((k, i) => {
    // A point just inside one edge, so contours that touch are not miscounted.
    const g = k.segs[0], end = g.points.at(-1);
    const probe = g.c === 'L' ? [(g.from[0] + end[0]) / 2, (g.from[1] + end[1]) / 2] : g.from;
    const depth = shapes.filter((q, j) => j !== i && q.contains(...probe)).length;
    const all = [k.start, ...k.segs.flatMap((s) => s.points)];
    const area = all.reduce((sum, [x, y], j) => { const [u, v] = all[(j + 1) % all.length]; return sum + x * v - u * y; }, 0);
    return (area > 0) === (depth % 2 === 0) ? forward(k) : backward(k);
  }).join('');
}
