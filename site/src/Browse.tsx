import { useMemo, useRef, useState } from 'react';
import { iconNames, legacyNames } from '@mojolayers/icons/registry';
import { coreVariants, studioVariants, workshopVariants, budVariants } from '@mojolayers/icons';
import type { IconVariant } from '@mojolayers/icons';
import releases from './releases.json';
import { Brand, Footer, Glyph, pascal, useCopy } from './shared';

const FAMILIES: [string, readonly IconVariant[]][] = [['Core', coreVariants], ['Studio', studioVariants], ['Workshop', workshopVariants], ['Bud', budVariants]];
const ALL: IconVariant[] = FAMILIES.flatMap(([, v]) => [...v]);
// A release that adds styles shows them off on the home page; the filter is for new icons.
const NEWEST = releases.find((r) => !('styles' in r)) ?? releases[0];
const FRESH = new Set(NEWEST.icons);
const ACCENTS = {
  signal: { label: 'Signal', accent: '#FF5A36', side: '#7A2A12' },
  acid: { label: 'Acid', accent: '#9BC21A', side: '#3F5208' },
  ultra: { label: 'Ultra', accent: '#8B7CFF', side: '#3A2C86' },
  bubble: { label: 'Bubble', accent: '#FF4FA3', side: '#7A1A4A' },
  bud: { label: 'Bud', accent: '#6E5FF0', side: '#2E2470' },
  boardroom: { label: 'Boardroom', accent: '#1F3A8A', side: '#0B1A45' }
};
type AccentKey = keyof typeof ACCENTS;
const cap = (s: string) => (s === 'softcut' ? 'Soft Cut' : s[0].toUpperCase() + s.slice(1));

// Old names grouped by the ML glyph they now point to.
const aliasesFor: Record<string, string[]> = {};
for (const [old, ml] of Object.entries(legacyNames)) (aliasesFor[ml] ??= []).push(old);

function initialState() {
  const p = new URLSearchParams(window.location.search);
  const style = (p.get('style') as IconVariant) || 'line';
  return { q: p.get('q') ?? '', style: ALL.includes(style) ? style : 'line', sel: p.get('icon') ?? 'shield-check' };
}

export function Browse() {
  const init = useMemo(initialState, []);
  const [q, setQ] = useState(init.q);
  const [style, setStyle] = useState<IconVariant>(init.style);
  const [size, setSize] = useState(24);
  const [accentKey, setAccentKey] = useState<AccentKey>('signal');
  const [sel, setSel] = useState(init.sel);
  const [copied, copy] = useCopy();
  const stage = useRef<HTMLDivElement>(null);

  const [onlyNew, setOnlyNew] = useState(false);
  const pool = iconNames;
  const term = q.trim().toLowerCase();
  const list = pool.filter(
    (n) => (!onlyNew || FRESH.has(n)) && (!term || n.includes(term) || (aliasesFor[n] ?? []).some((a) => a.toLowerCase().includes(term)))
  );
  const current = pool.includes(sel) ? sel : list[0] ?? pool[0];
  const { accent, side } = ACCENTS[accentKey];
  const inkFor = (v: IconVariant) => (v === 'tile' ? '#FFFFFF' : ['extrude', 'facet', 'clay', 'glass'].includes(v) ? side : v === 'duotone' ? accent : '#09080F');
  const name = pascal(current);
  const usesAccent = !['line', 'sharp', 'duotone'].includes(style);
  const jsx =
    `import { ${name} } from '@mojolayers/icons'\n\n` +
    `<${name}${style === 'line' ? '' : ` variant="${style}"`}${usesAccent ? ` accent="${accent}"` : ''} size={${size}} />`;

  const sync = (next: { q?: string; style?: string; icon?: string }) => {
    const p = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(next)) v ? p.set(k, v) : p.delete(k);
    window.history.replaceState({}, '', `/icons${p.toString() ? `?${p}` : ''}`);
  };
  const pickStyle = (v: IconVariant) => { setStyle(v); sync({ style: v === 'line' ? '' : v }); };
  const pickIcon = (n: string) => { setSel(n); sync({ icon: n }); };

  const downloadSvg = () => {
    const svg = stage.current?.querySelector('svg');
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('width', '24');
    clone.setAttribute('height', '24');
    clone.removeAttribute('class');
    const blob = new Blob([clone.outerHTML], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${current}-${style}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="browse">
      <header className="browse-head">
        <div className="wrap header" style={{ paddingTop: 20, paddingBottom: 20 }}>
          <Brand small={false} />
          <nav className="nav" aria-label="Main">
            <a href="/icons" aria-current="page">Icons</a>
            <a href="/#styles">Styles</a>
            <a href="/#docs">Docs</a>
            <a href="https://github.com/Mojo-Layers/ML-Icons">GitHub</a>
          </nav>
        </div>
      </header>
      <main className="wrap browse-body">
        <div className="head-row">
          <h1 className="section-title" style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>
            Browse {iconNames.length} icons
          </h1>
          <span style={{ fontSize: 14, color: '#5E5A68' }} aria-live="polite">
            {list.length} shown in {cap(style)}
          </span>
        </div>
        <div className="toolbar">
          <label className="search">
            <Glyph name="search" size={18} color="#5E5A68" />
            <input
              type="search"
              value={q}
              onChange={(e) => { setQ(e.target.value); sync({ q: e.target.value }); }}
              placeholder="Search icons, or an old Lucide or Font Awesome name"
              aria-label="Search icons"
            />
          </label>
          <div className="chips">
            <button type="button" className="chip" aria-pressed={onlyNew} onClick={() => setOnlyNew(!onlyNew)}>
              New in {NEWEST.version}
            </button>
            {FAMILIES.map(([family, list]) => (
            <div role="group" aria-label={`${family} styles`} key={family}>
              {list.map((v) => (
                <button key={v} type="button" className="chip" aria-pressed={style === v} onClick={() => pickStyle(v)}>
                  {cap(v)}
                </button>
              ))}
            </div>
            ))}
            <div role="group" aria-label="Size">
              {[16, 24, 32].map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={size === s} onClick={() => setSize(s)}>
                  {s}px
                </button>
              ))}
            </div>
            <div role="group" aria-label="Accent colour">
              {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
                <button key={k} type="button" className="chip" aria-pressed={accentKey === k} onClick={() => setAccentKey(k)}>
                  <span className="swatch" style={{ background: ACCENTS[k].accent }} />
                  {ACCENTS[k].label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="layout">
          <div className="grid">
            {list.length === 0 && (
              <div className="empty">
                <Glyph name="search" variant="block" accent="#FF5A36" size={56} />
                <strong>No icons match “{q}”</strong>
                <span style={{ color: '#5E5A68', fontSize: 14 }}>
                  Try a shorter word{onlyNew ? ', or turn off the New filter' : ''}.
                </span>
              </div>
            )}
            {list.map((n) => (
              <button key={n} type="button" className="cell" aria-pressed={n === current} onClick={() => pickIcon(n)} title={pascal(n)}>
                <Glyph name={n} variant={style} size={size} color={inkFor(style)} accent={accent} />
                <span>{n}</span>
              </button>
            ))}
          </div>
          <aside className="detail" aria-label="Selected icon">
            <div className="stage" ref={stage}>
              <Glyph name={current} variant={style} size={128} color={inkFor(style)} accent={accent} />
            </div>
            <div>
              <h2>{name}</h2>
              <span className="meta">
                {current} · {ALL.length} styles
              </span>
            </div>
            <div className="strip" role="group" aria-label="Show this icon in another style">
              {ALL.map((v) => (
                <button key={v} type="button" aria-pressed={style === v} aria-label={`Show ${v}`} title={cap(v)} onClick={() => pickStyle(v)}>
                  <Glyph name={current} variant={v} size={26} color={inkFor(v)} accent={accent} />
                </button>
              ))}
            </div>
            <pre>{jsx}</pre>
            <div className="row" style={{ gap: 10 }}>
              <button type="button" className="btn btn-acid" onClick={() => copy(jsx)}>
                <Glyph name={copied ? 'check' : 'copy'} size={16} />
                {copied ? 'Copied' : 'Copy JSX'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={downloadSvg}>
                <Glyph name="download" size={16} />
                Download SVG
              </button>
            </div>
            {aliasesFor[current] && (
              <div className="aliases">
                Also answers to
                <code>{aliasesFor[current].slice(0, 12).join(' · ')}{aliasesFor[current].length > 12 ? ' …' : ''}</code>
              </div>
            )}
          </aside>
        </div>
      </main>
      <div style={{ background: '#09080F' }}>
        <Footer />
      </div>
    </div>
  );
}
