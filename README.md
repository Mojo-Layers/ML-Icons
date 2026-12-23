# ML Icons

**One React icon set, seventeen styles.** Quiet line icons for a busy product dashboard, clay, glass and 3D-printed ones for a homepage, all from one package and one set of names. New icons land every week, and a new style every six months.

Made by [Mojo Layers](https://mojolayers.com) · [icons.mojolayers.com](https://icons.mojolayers.com)

![All seventeen styles of ML Icons](docs/preview.svg)

## Install

```sh
npm i @mojolayers/icons
```

React 18 or later is a peer dependency.

## Use

```tsx
import { ShieldCheck, Spinner } from '@mojolayers/icons';

<ShieldCheck className="size-4 text-muted-foreground" />          // line, the default
<ShieldCheck variant="duotone" size={48} />                         // two tones of one colour
<ShieldCheck variant="tile" accent="#30A46C" size={20} />           // sidebar tile
<ShieldCheck variant="extrude" color="#3A2C86" accent="#8B7CFF" />  // loud
<Spinner className="size-4 animate-spin" />
```

Every icon is a named export, so bundlers only ship the icons you import. A single icon adds about 3 KB gzipped, with all seventeen styles in it.

## Styles

| Family | Variant | What it is | Good for |
| --- | --- | --- | --- |
| Core | `line` | 2-unit stroke, round ends, no fill | Product UI, tables, toolbars |
| Core | `sharp` | The same lines with square ends and mitred corners | Formal, technical brands |
| Core | `duotone` | Line plus a 28% tone of the ink colour | Empty states, settings cards |
| Core | `tint` | Line plus a solid accent fill | Marketing, onboarding |
| Core | `layered` | An accent copy offset down and right, like a misregistered print | Loud pages, campaign art |
| Studio | `block` | Solid shapes with cut-out detail and one accent part | Navigation, dashboards |
| Studio | `extrude` | Block shapes with real depth: accent face, ink side | Hero art, empty states |
| Studio | `pixel` | Drawn cell by cell on a 12 × 12 grid | Dev tools, retro and playful brands |
| Studio | `tile` | A white Block glyph on a coloured rounded square | Sidebars, launchers, category chips |
| Workshop | `print` | Beads of colour laid down in layers, like a 3D print | Maker brands, hero art |
| Workshop | `sketch` | Pen lines gone over twice, with hatched fills | Notes, whiteboards, friendly docs |
| Workshop | `facet` | A low-poly solid, cut like a gem | Games, rewards, feature art |
| Workshop | `clay` | Soft rounded lumps, lit from the top left | Onboarding, consumer apps |
| Workshop | `glass` | A see-through pane with a sheen and a bright edge | Landing pages, widgets |
| Workshop | `sticker` | A die-cut shape with a white edge and a shadow | Badges, social, merch |
| Bud | `bowline` | A rounded 2.2 line bent like Bud, Dibble's mascot: tight corners on the left, a full bowl on the right, one solid accent part | Friendly product UI, agent apps |
| Bud | `softcut` | Chunky solid pieces cut from the same outline, ink and accent, detail cut out | Tab bars, selected states, mascot brands |

Every icon comes in every style.

## Props

| Prop | Default | Notes |
| --- | --- | --- |
| `size` | `24` | Number (px) or any CSS length. Tailwind `size-*` classes work too. |
| `variant` | `'line'` | One of the seventeen styles above. |
| `strokeWidth` | `var(--ml-stroke, 2)` | Core styles only, in 24-grid units. `layered` uses 2.25. |
| `color` | `currentColor` | The ink. Text colour classes such as `text-primary` just work. |
| `accent` | `var(--ml-accent, #FF5A36)` | Fill for `tint`, `layered` and every studio, workshop and Bud style. For `facet`, `clay`, `glass` and `sticker` it is the body, and `color` is the detail. For `tile` it is the tile colour. For `extrude` it is the face, and `color` is the side. |
| `title` | none | Gives the icon a name for screen readers. Without it the icon is `aria-hidden`. |
| `ref`, `className`, `style`, other SVG props | | Passed through to the `<svg>`. |

The type for a prop that takes an icon is `IconComponent`. `LucideIcon` is exported as an alias of it, so existing prop types keep compiling.

## Theming

```css
:root {
  --ml-stroke: 2;
  --ml-accent: #FF5A36;
  --ml-tone-opacity: 0.28;
}
.boardroom {
  --ml-accent: #1F3A8A;
  --ml-tone-opacity: 0.16;
}
```

## Coming from Lucide or Font Awesome

Swap the import path and keep your names:

```tsx
// before
import { AlertTriangle, Loader2, Edit } from 'lucide-react';
// after
import { AlertTriangle, Loader2, Edit } from '@mojolayers/icons/lucide';
```

Font Awesome names become components. React reads lowercase tags as HTML, so give each one a capitalised name when you import it:

```tsx
// before
<FontAwesomeIcon icon={faXmark} />
// after
import { faXmark as Close } from '@mojolayers/icons/fontawesome';
<Close />
```

Several old names now share one glyph. For example `AlertTriangle`, `TriangleAlert`, `faTriangleExclamation` and `faExclamationTriangle` all render `TriangleAlert`. The full map is in [`masters/aliases.json`](masters/aliases.json): 672 old names.

### Icon names stored as strings

If your app saves an icon name, for example in a database row, resolve it at render time:

```tsx
import { resolveIcon } from '@mojolayers/icons/registry';

const Icon = resolveIcon(row.icon);           // 'AlertTriangle', 'faCabinetFiling', 'shield-check'…
<Icon className="size-4" />                   // unknown names fall back to FileText
```

`@mojolayers/icons/registry` also exports `icons` (every component by name), `iconNames` and `legacyNames`. It loads the whole set, so use it only where you need lookup by string, such as an icon picker.

## Plain SVG

Every icon in every style is also a standalone file in [`svg/`](svg), for example `svg/line/shield-check.svg` or `svg/tile/shield-check.svg`. The ink is `currentColor` and the accent is `#FF5A36`; change either in your own copy.

## Without React

`@mojolayers/icons/paths` is the drawings as plain strings, one named export per icon: `[line, fill, solid]` on the 24 grid. Stroke `line` 2 wide with round caps and joins, fill `solid` as it is, and put `fill` in an accent colour behind `line` for the tint style. React is an optional peer dependency.

```ts
import { Search } from '@mojolayers/icons/paths';
const [line] = Search;
```

The Bud family has its own exports, `@mojolayers/icons/paths/softcut` and `/paths/bowline`: each icon is `[ink, accent]`, two filled paths, the second drawn over the first. For a selected state, give the ink your accent and the accent part a paler shade of it.

## Rust

[`rust/ml_icons.rs`](rust/ml_icons.rs) has a static for every icon in the shape [Rune](https://github.com/anomalyco/rune)'s `Icon` takes (`name`, `view: 24.0`, an SVG `body` in `currentColor`). Copy the file into your crate.

```rust
#[rustfmt::skip]
mod ml_icons;

icon(&ml_icons::SEARCH, 16.0).color(label)          // line
icon(&ml_icons::INBOX_SOLID, 22.0).color(accent)    // solid, for the selected tab
ml_icons::named("shield-check")                     // Option<&'static Icon>, by name
```

The Bud family comes as two layers, `NAME_SOFTCUT` and `NAME_SOFTCUT_ACCENT` (the same for `BOWLINE`), since an `Icon` is painted in one colour; `ml_icons::softcut("inbox")` returns both.

`NAME_FILL` is the inner shape of a line drawing. Draw it in an accent colour behind `NAME` to get the tint style. Solids are the Block drawing flattened to one path, so they need no mask support.

## Swift

[`swift/MLIcons.xcassets`](swift/MLIcons.xcassets) holds every icon as a custom SF Symbol, and [`swift/MLIcons.swift`](swift/MLIcons.swift) names them. Add both to your target.

```swift
MLIcon.search.image                       // line
MLIcon.inbox.fillImage                    // solid, for the selected tab
Label("New chat", ml: .compose)
Tab("Chats", image: MLIcon.messages.filled) { ... }

MLIcon.shieldCheck.image
    .font(.title2.weight(.semibold))      // follows Dynamic Type and font weight
    .symbolRenderingMode(.palette)
    .foregroundStyle(.primary, accent)    // the accent part is the secondary layer
```

`MLIcon.inbox.softcutImage` and `.bowlineImage` are the Bud family: two layers, ink then accent, for `.symbolRenderingMode(.palette)`. They keep one shape at every weight.

The line symbols have Ultralight, Regular and Black masters, so every weight is interpolated, and two layers: the part that does the job is secondary under `.hierarchical` and `.palette`. Solid symbols keep one shape at every weight.

The images are decorative (a custom symbol has no spoken name), so give an icon-only button its own `accessibilityLabel`.

Both exports are written by `scripts/native.mjs` as part of `npm run build`. Commit them.

## How it is built

```
masters/core.json     one stroke path + one fill path per glyph (24 grid)
masters/studio.json   solid shape, cut-outs, accent part and pixel cells per glyph
masters/baked.json    Print beads and Sketch strokes, worked out by npm run draw
masters/bud/          Bowline and Soft Cut drawings, a pair per glyph
masters/bud.json      the same, flattened to ink and accent by npm run draw
masters/batches/      the source drawings, one file per batch
masters/aliases.json  old Lucide and Font Awesome names → ML names
scripts/generate.mjs  writes src/icons/* and the entry points
scripts/svg.mjs       writes svg/ and docs/preview.svg from the built components
scripts/native.mjs    writes rust/ml_icons.rs and swift/ from the masters
scripts/check.mjs     renders every icon in every style and checks every alias
```

```sh
npm install
npm test        # generate, build with tsup, then check
```

### Drawing rules

- 24 × 24 canvas with a 2-unit margin. Only the Layered and Extrude offsets cross it.
- 2-unit stroke, round ends and corners. Sharp swaps these for square ends and mitred corners.
- Outer corner radius 2, inner radius 1. Keep at least 2 units between parallel strokes, so a 12 px render keeps 1 px of space.
- Dots are circles of radius 1.
- Every closed line glyph has a fill path inside its outline; Duotone, Tint and Layered draw from it.
- Studio glyphs are built from rounded rectangles, circles and capsules. Detail is cut out, not drawn on.
- Pixel glyphs fit a 12 × 12 grid of 2-unit cells.
- Bud glyphs bend like the mascot (`D()` in `scripts/bud.mjs`): tight corners on the left, a full bowl on the right. Bowline strokes are 2.2 wide; Soft Cut is solid, with cut-outs at least 1.7 wide.

To add an icon, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Website

The site at [icons.mojolayers.com](https://icons.mojolayers.com) lives in [`site/`](site): a Vite and React app that uses this package.

```sh
npm run site:build   # builds the package, then the site into site/dist
npm --prefix site run dev
```

It deploys on Cloudflare Pages with build command `npm run site:build` and output directory `site/dist`.

## Releasing

Bump `version` in `package.json`, push, then publish a GitHub release tagged `v<version>`. `.github/workflows/release.yml` tests and publishes to npm under `@mojolayers` with npm Trusted Publishing, so no token is stored. The package's trusted publisher on npmjs.com is GitHub Actions, `Mojo-Layers` / `ML-Icons` / `release.yml`.

## Licence

[MIT](LICENSE) © Mojo Layers. Many of the line drawings come from or are based on [Lucide](https://lucide.dev) (ISC) and Feather (MIT); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
