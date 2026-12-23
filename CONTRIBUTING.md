# Adding icons

Every icon ships in every style, so each one needs five drawings: **line**, **solid**, **pixel**, **Bowline** and **Soft Cut**. Print and Sketch are worked out from the first three.

## Steps

1. Pick names from [docs/backlog.md](docs/backlog.md). Check that no existing icon or alias already covers the idea.
2. Add a batch file, `masters/batches/YYYY-MM-DD-<topic>.mjs`. Never edit an old batch to add icons.
3. Add its Bowline and Soft Cut pair to a file in `masters/bud/` (fields in `scripts/bud.mjs`), and check them with `node scripts/bud-sheet.mjs /tmp/bud.png <icon>`.
4. `npm run draw`, then `npm run build`.
5. `node scripts/sheet.mjs /tmp/sheet.png <icon> <icon> …` and **look at the picture**. Fix anything that is hard to name at a glance, then repeat.
6. Add old Lucide and Font Awesome names for the new icons to `masters/aliases.json`. If an old name pointed at a stand-in, point it at the new icon.
7. Bump the minor version in `package.json` (`npm version minor --no-git-tag-version`) and add an entry to the top of `site/src/releases.json`. The site's "Just added" section reads it.
8. Tick the icons off in `docs/backlog.md`.
9. `npm test`, then `npm run site:build`.

## A batch entry

```js
import { R, Ci, Cap } from '../../scripts/shapes.mjs';
export default {
  smartphone: {
    line: [R(6, 2, 12, 20, 2.5) + 'M11 18.5h2', R(6, 2, 12, 20, 2.5)], // [stroke path, fill path or '']
    s: R(4.5, 1, 15, 22, 3.5),   // solid silhouette
    kf: Ci(12, 20, 1.2),         // filled cut-outs (optional)
    k: '',                       // stroked cut-outs, 1.8 wide (optional)
    a: R(7, 4, 10, 13.2, 1),     // the accent part (optional, but most icons want one)
    px: '#######/#ooooo#/…'      // rows split by "/": # ink, o accent, . empty; 12 x 12 at most
  }
};
```

`scripts/shapes.mjs` has the helpers: `R` rounded rectangle, `Ci` circle, `Cap` capsule, `Chain` capsules through points, `Rot` turned rectangle, `Star`, `Arc` and the shared `DOC`, `FOLD` and `SHIELD` silhouettes.

## Drawing rules

- 24 × 24 grid. Lines stay between 2 and 22; solids may reach 0.8 and 23.2.
- Lines are 2 wide. Keep 2 units between parallel strokes. A dot is `h.01`.
- **Draw line icons yourself.** Do not copy or trace paths from Lucide, Font Awesome or any other set.
- Solids are chunky: nothing thinner than 2.4 units, gaps of at least 1.4. Cut detail out, do not draw it on.
- `a` sits on top of `s` and ignores the cut-outs. To put a hole in it, wind the hole the other way.
- The accent marks the part that does the job: the lens, the flame, the arrowhead.
- Pixel icons are drawn by hand, usually 10 × 10. They are not scaled-down solids.
- No logos, brand marks, or characters from other people's work.

## Releases

Pushing to `main` updates [icons.mojolayers.com](https://icons.mojolayers.com). Running the **Publish to npm** workflow, or publishing a GitHub release, puts the version in `package.json` on npm.
