// Renders icons to a PNG so you can look at them before you ship them.
//   node scripts/sheet.mjs out.png camera coffee bug      (after npm run build)
import { writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { sheet } from './svg.mjs';
const [out, ...names] = process.argv.slice(2);
if (!out || !names.length) throw new Error('Usage: node scripts/sheet.mjs out.png <icon> [icon…]');
writeFileSync(out, new Resvg(sheet(names), { fitTo: { mode: 'zoom', value: 1.6 } }).render().asPng());
