import { variants } from '@mojolayers/icons';
import type { IconVariant } from '@mojolayers/icons';
import { iconNames } from '@mojolayers/icons/registry';
import releases from './releases.json';
import { Brand, Footer, Glyph, INSTALL, useCopy } from './shared';

const collage: { g: string; v: IconVariant; bg: string; ink: string; accent: string; rot: number }[] = [
  { g: 'shield-check', v: 'extrude', bg: '#8B7CFF', ink: '#2B1E6B', accent: '#FFF7D6', rot: -4 },
  { g: 'zap', v: 'layered', bg: '#14121C', ink: '#F4F1EA', accent: '#FF5A36', rot: 3 },
  { g: 'bell', v: 'pixel', bg: '#C6F432', ink: '#09080F', accent: '#FF5A36', rot: -2 },
  { g: 'coffee', v: 'clay', bg: '#FFF7D6', ink: '#3A2C86', accent: '#FF8FB8', rot: 2 },
  { g: 'sparkles', v: 'block', bg: '#FF5A36', ink: '#09080F', accent: '#FFF7D6', rot: 0 },
  { g: 'camera', v: 'glass', bg: '#E4F1FF', ink: '#123A5C', accent: '#2E9BFF', rot: -3 },
  { g: 'heart', v: 'sticker', bg: '#FF4FA3', ink: '#09080F', accent: '#C6F432', rot: 4 },
  { g: 'rocket', v: 'print', bg: '#14121C', ink: '#F4F1EA', accent: '#8B7CFF', rot: -1 },
  { g: 'trophy', v: 'facet', bg: '#5CE1E6', ink: '#0F3A4A', accent: '#FF5A36', rot: 3 }
];

const sample = ['search', 'calendar', 'users', 'settings', 'lock'];
const families: { name: string; note: string; styles: { name: string; v: IconVariant; ink: string; accent: string; use: string }[] }[] = [
  {
    name: 'Core',
    note: 'Drawn as one line',
    styles: [
      { name: 'Line', v: 'line', ink: '#09080F', accent: '#09080F', use: 'The default for product UI.' },
      { name: 'Sharp', v: 'sharp', ink: '#09080F', accent: '#09080F', use: 'Square ends for formal brands.' },
      { name: 'Duotone', v: 'duotone', ink: '#1F3A8A', accent: '#1F3A8A', use: 'One colour, two tones.' },
      { name: 'Tint', v: 'tint', ink: '#09080F', accent: '#FF5A36', use: 'A warm accent fill.' },
      { name: 'Layered', v: 'layered', ink: '#09080F', accent: '#8B7CFF', use: 'An offset print layer.' }
    ]
  },
  {
    name: 'Studio',
    note: 'Drawn as solid shapes and pixels',
    styles: [
      { name: 'Block', v: 'block', ink: '#09080F', accent: '#FF5A36', use: 'Solid with cut-out detail.' },
      { name: 'Extrude', v: 'extrude', ink: '#3A2C86', accent: '#8B7CFF', use: 'Real depth, in colour.' },
      { name: 'Pixel', v: 'pixel', ink: '#09080F', accent: '#E5484D', use: 'A 12 × 12 pixel grid.' },
      { name: 'Tile', v: 'tile', ink: '#FFFFFF', accent: '#3E63DD', use: 'Coloured squares for navigation.' }
    ]
  },
  {
    name: 'Workshop',
    note: 'Made of something',
    styles: [
      { name: 'Print', v: 'print', ink: '#09080F', accent: '#FF5A36', use: 'Laid down in beads, like a 3D print.' },
      { name: 'Sketch', v: 'sketch', ink: '#1B1A22', accent: '#3E9BFF', use: 'Pen lines and hatching.' },
      { name: 'Facet', v: 'facet', ink: '#2B1E6B', accent: '#8B7CFF', use: 'Low-poly, cut like a gem.' },
      { name: 'Clay', v: 'clay', ink: '#3A2C86', accent: '#FF8FB8', use: 'Soft, rounded and lit.' },
      { name: 'Glass', v: 'glass', ink: '#123A5C', accent: '#2E9BFF', use: 'See-through, with a sheen and a bright edge.' },
      { name: 'Sticker', v: 'sticker', ink: '#09080F', accent: '#9BD60F', use: 'Die-cut with a white edge.' }
    ]
  },
  {
    name: 'Bud',
    note: 'Bent like a mascot: tight on the left, a full bowl on the right',
    styles: [
      { name: 'Bowline', v: 'bowline', ink: '#221B33', accent: '#6E5FF0', use: 'A rounded line with one solid accent part.' },
      { name: 'Soft Cut', v: 'softcut', ink: '#221B33', accent: '#6E5FF0', use: 'Chunky solid pieces with the detail cut out.' }
    ]
  }
];
const latest: { version: string; icons: string[]; note: string; styles?: string[] } = releases[0];

const freshLooks: { v: IconVariant; bg: string; ink: string; accent: string }[] = [
  { v: 'softcut', bg: '#ECEAF6', ink: '#221B33', accent: '#6E5FF0' },
  { v: 'bowline', bg: '#FFFFFF', ink: '#221B33', accent: '#6E5FF0' },
  { v: 'clay', bg: '#FFE3EE', ink: '#3A2C86', accent: '#FF8FB8' },
  { v: 'print', bg: '#1C1926', ink: '#F4F1EA', accent: '#FF5A36' },
  { v: 'sticker', bg: '#8B7CFF', ink: '#09080F', accent: '#C6F432' },
  { v: 'facet', bg: '#F2F0EA', ink: '#7A2A12', accent: '#FF5A36' },
  { v: 'sketch', bg: '#FFF7D6', ink: '#1B1A22', accent: '#3E9BFF' },
  { v: 'glass', bg: '#E4F1FF', ink: '#123A5C', accent: '#2E9BFF' },
  { v: 'block', bg: '#C6F432', ink: '#09080F', accent: '#FF5A36' }
];

const quiet = [
  { g: 'mail', t: 'Inbox', c: '#E5484D', bg: '#FDF2F2', sg: 'circle-alert', s: '3 unread', sc: '#9A3412' },
  { g: 'calendar', t: 'Schedule', c: '#30A46C', bg: 'transparent', sg: 'clock', s: 'Next in 2 hours', sc: '#3D3A46' },
  { g: 'folder', t: 'Projects', c: '#8E4EC6', bg: 'transparent', sg: 'circle-check', s: 'All synced', sc: '#166534' },
  { g: 'users', t: 'Team', c: '#3E63DD', bg: 'transparent', sg: 'circle-check', s: '12 online', sc: '#166534' },
  { g: 'chart-bar', t: 'Reports', c: '#F76B15', bg: 'transparent', sg: 'spinner', s: 'Building', sc: '#3D3A46' }
];

const features = [
  { g: 'code', c: '#FF5A36', t: 'A drop-in', d: 'The same props as lucide-react. Old Lucide and Font Awesome names work as aliases.' },
  { g: 'layers', c: '#C6F432', t: `${variants.length} styles`, d: 'Switch the style with one prop. Your markup and icon names stay the same.' },
  { g: 'target', c: '#8B7CFF', t: 'Sharp at 12px', d: 'Drawn on a 24 grid with 2-unit spacing, so small sizes stay crisp.' },
  { g: 'sliders', c: '#5CE1E6', t: 'Themed with CSS', d: 'The ink follows currentColor. Accents and stroke weight come from CSS variables.' }
];

function InstallButton({ dark }: { dark?: boolean }) {
  const [copied, copy] = useCopy();
  return (
    <button type="button" className="btn btn-code" onClick={() => copy(INSTALL)} aria-label="Copy install command">
      {!dark && <span style={{ color: '#A39FB0' }}>$</span>}
      {INSTALL}
      <Glyph name={copied ? 'check' : 'copy'} size={16} color="#C6F432" />
      <span className="sr-only" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        {copied ? 'Copied' : ''}
      </span>
    </button>
  );
}

export function Home() {
  return (
    <>
      <header className="wrap header">
        <Brand />
        <nav className="nav" aria-label="Main">
          <a href="/icons">Icons</a>
          <a href="#styles">Styles</a>
          <a href="#docs">Docs</a>
          <a href="https://github.com/Mojo-Layers/ML-Icons">GitHub</a>
          <a href="/icons" className="btn btn-acid">
            Browse icons <Glyph name="arrow-right" size={18} />
          </a>
        </nav>
      </header>
      <main>
        <section className="wrap hero">
          <div className="hero-copy">
            <span className="pill">
              <span className="dot" />
              v{latest.version} · {iconNames.length} icons · {variants.length} styles
            </span>
            <h1>
              Icons, <span style={{ color: '#FF5A36' }}>layer</span> by <span style={{ color: '#C6F432' }}>layer.</span>
            </h1>
            <p className="lede">
              One React package with {variants.length} styles. Use quiet line icons for a busy product dashboard and loud extruded ones for a studio homepage, without swapping libraries.
            </p>
            <div className="row">
              <a href="/icons" className="btn btn-signal">
                Browse the set <Glyph name="arrow-right" size={18} />
              </a>
              <InstallButton />
            </div>
          </div>
          <div className="collage" aria-hidden="true">
            {collage.map((c) => (
              <div key={c.g + c.v} style={{ background: c.bg, transform: `rotate(${c.rot}deg)` }}>
                <Glyph name={c.g} variant={c.v} color={c.ink} accent={c.accent} size="56%" />
              </div>
            ))}
          </div>
        </section>

        <section id="styles" className="light">
          <div className="wrap">
            <div className="head-row">
              <h2 className="section-title">{variants.length} styles. One import.</h2>
              <p>
                Set <code>variant</code> on any icon. Every icon comes in every style, and we add one new style every six months.
              </p>
            </div>
            {families.map((f) => (
              <div className="family" key={f.name}>
                <div className="family-name">
                  {f.name}
                  <span>{f.note}</span>
                </div>
                <div className="style-grid">
                  {f.styles.map((s) => (
                    <div className="style-card" key={s.v}>
                      <header>
                        {s.name} <code>{s.v}</code>
                      </header>
                      <div className="icons">
                        {sample.map((g) => (
                          <Glyph key={g} name={g} variant={s.v} color={s.ink} accent={s.accent} size={26} />
                        ))}
                      </div>
                      <p>{s.use}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: 96 }} aria-labelledby="new">
          <div className="head-row">
            <h2 id="new" className="section-title">Just added</h2>
            <p style={{ color: '#CFCBD8' }}>
              {latest.styles ? `${latest.styles.length} new styles` : `${latest.icons.length} new icons`} in v{latest.version}. {latest.note}
            </p>
          </div>
          <div className="fresh">
            {latest.icons.map((n, i) => {
              const look = freshLooks[i % freshLooks.length];
              return (
                <a key={n} href={`/icons?icon=${n}&style=${look.v}`} style={{ background: look.bg }} aria-label={`${n}, shown in ${look.v}`}>
                  <Glyph name={n} variant={look.v} color={look.ink} accent={look.accent} size={48} />
                </a>
              );
            })}
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: 96, paddingBottom: 96 }}>
          <h2 className="section-title">
            Quiet when it counts.
            <br />
            <span style={{ color: '#FF5A36' }}>Loud</span> when it doesn’t.
          </h2>
          <div className="split">
            <div className="quiet">
              <span className="kicker">TILE + LINE · PRODUCT UI</span>
              {quiet.map((q) => (
                <div className="quiet-row" key={q.t} style={{ background: q.bg }}>
                  <Glyph name={q.g} variant="tile" accent={q.c} size={22} />
                  <span>{q.t}</span>
                  <span className="status" style={{ color: q.sc }}>
                    <Glyph name={q.sg} size={14} className={q.sg === 'spinner' ? 'spin' : undefined} />
                    {q.s}
                  </span>
                </div>
              ))}
            </div>
            <div className="loud">
              <span className="kicker">EXTRUDE + LAYERED · CAMPAIGN</span>
              <div className="row" style={{ gap: 20, alignItems: 'flex-end' }}>
                <Glyph name="package" variant="extrude" color="#09080F" accent="#C6F432" size={120} />
                <Glyph name="zap" variant="extrude" color="#09080F" accent="#FFF7D6" size={88} />
                <Glyph name="sparkles" variant="layered" color="#09080F" accent="#FFF7D6" size={72} />
              </div>
              <strong>
                Loud enough
                <br />
                for the homepage.
              </strong>
            </div>
          </div>
        </section>

        <section id="docs" className="docs">
          <div className="wrap">
            <div className="features">
              {features.map((f) => (
                <div className="feature" key={f.t}>
                  <Glyph name={f.g} variant="block" color="#F4F1EA" accent={f.c} size={36} />
                  <strong>{f.t}</strong>
                  <span>{f.d}</span>
                </div>
              ))}
            </div>
            <div className="code">
              <div className="code-tab">App.tsx</div>
              <pre>
                <span className="k">import</span> {'{ ShieldCheck, Spinner }'} <span className="k">from</span> <span className="s">'@mojolayers/icons'</span>
                {'\n\n'}
                <span className="c">// sleek</span>
                {'\n<ShieldCheck className='}
                <span className="s">"size-4 text-muted"</span>
                {' />\n\n'}
                <span className="c">// sidebar</span>
                {'\n<ShieldCheck variant='}
                <span className="s">"tile"</span>
                {' accent='}
                <span className="s">"#30A46C"</span>
                {' />\n\n'}
                <span className="c">// loud</span>
                {'\n<ShieldCheck variant='}
                <span className="s">"extrude"</span>
                {' size={96} />\n\n'}
                <span className="c">// still a drop-in for lucide-react</span>
                {'\n'}
                <span className="k">import</span> {'{ AlertTriangle }'} <span className="k">from</span> <span className="s">'@mojolayers/icons/lucide'</span>
              </pre>
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="wrap">
            <div className="cta-band">
              <div style={{ flex: '1 1 420px' }}>
                <h2>Start with one line.</h2>
                <p>
                  Tree-shakeable, typed and ready for Tailwind. Source on <a href="https://github.com/Mojo-Layers/ML-Icons" style={{ textDecoration: 'underline' }}>GitHub</a>.
                </p>
              </div>
              <div className="row">
                <InstallButton dark />
                <a href="/icons" className="btn btn-outline">
                  Browse icons
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
