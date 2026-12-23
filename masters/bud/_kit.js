// Small makers for the two styles, shared by the batches. Each returns [Bowline, Soft Cut].
import { D, Ci } from '../../scripts/bud.mjs';

/** A glyph made of lines: ink strokes, with the part that does the job in accent. */
export const line = (l, a = '', soft = {}) => [{ l, a }, { l, a, lw: 3.1, aw: 3.1, ...soft }];
/**
 * A container: outlined in Bowline, a solid mass in Soft Cut with its detail cut out.
 * `i` is ink detail, `a` accent strokes, `f` accent solids.
 */
export const box = (shape, { i = '', a = '', f = '' } = {}, A = {}, B = {}) => [
  { l: shape + i, a, f, ...A },
  { s: shape, k: i, a, f, aw: 2.4, ...B }
];
/** A round one. */
export const disc = (parts, A, B) => box(Ci(12, 12, 9.2), parts, A, { s: Ci(12, 12, 10.4), ...B });

/** A page with a folded corner and the bowl at the bottom right. */
export const sheet = 'M6.4 2.9H13.4L19.8 9.3V14.6C19.8 18.2 16.9 21.1 13.3 21.1H6.4C5.2 21.1 4.2 20.2 4.2 19V5C4.2 3.8 5.2 2.9 6.4 2.9Z';
const sheetS = 'M6.2 2.2H14L20.6 8.8V14.8C20.6 18.7 17.4 21.8 13.5 21.8H6.2C4.8 21.8 3.6 20.7 3.6 19.3V4.7C3.6 3.3 4.8 2.2 6.2 2.2Z';
export const file = (detail = {}, B = {}) => [
  { l: sheet + 'M13.2 3.4V9.4H19.4' + (detail.i ?? ''), a: detail.a, f: detail.f },
  { s: sheetS, kf: 'M13.6 3.6V9H19z', k: detail.i, a: detail.a, f: detail.f, aw: 2.4, ...B }
];

export const shield = 'M3.6 5.8C3.6 5.2 4 4.8 4.6 4.7C7.1 4.5 9.7 3.7 12 2.4C15.6 4.6 20.4 3.6 20.4 8.6V11.4C20.4 16.4 17 19.7 12 21.5C7 19.7 3.6 16.4 3.6 11.4Z';
export const screen = D(2.4, 3.2, 19.2, 14, 2.4, 6);
export const screenS = D(1.6, 2.4, 20.8, 15.6, 2.6, 6.8);
