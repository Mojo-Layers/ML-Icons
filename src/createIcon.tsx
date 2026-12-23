import { forwardRef, useId } from 'react';
import type { ReactNode } from 'react';
import type { GlyphData, IconComponent, IconProps, IconVariant, StudioGlyph } from './types';

export const coreVariants = ['line', 'sharp', 'duotone', 'tint', 'layered'] as const;
export const studioVariants = ['block', 'extrude', 'pixel', 'tile'] as const;
export const workshopVariants = ['print', 'sketch', 'facet', 'clay', 'glass', 'sticker'] as const;
export const budVariants = ['bowline', 'softcut'] as const;
/** Every style, in the order the site shows them. */
export const variants = [...coreVariants, ...studioVariants, ...workshopVariants, ...budVariants] as const;

const isCore = (v: IconVariant): boolean => (coreVariants as readonly string[]).includes(v);

const DEFAULT_ACCENT = 'var(--ml-accent, #FF5A36)';
const LAYER_OFFSET = 'translate(1.75 1.75)';

function renderCore(glyph: GlyphData, variant: IconVariant, accent: string, strokeWidth?: number | string): ReactNode {
  const [d, f] = glyph.core;
  const sharp = variant === 'sharp';
  const width = strokeWidth ?? (variant === 'layered' ? 2.25 : 'var(--ml-stroke, 2)');
  const stroke = {
    stroke: 'currentColor',
    strokeLinecap: sharp ? ('square' as const) : ('round' as const),
    strokeLinejoin: sharp ? ('miter' as const) : ('round' as const),
    style: { strokeWidth: width }
  };
  return (
    <>
      {variant === 'layered' && (
        <g transform={LAYER_OFFSET}>
          {f ? <path d={f} fill={accent} /> : <path d={d} {...stroke} stroke={accent} />}
        </g>
      )}
      {variant === 'duotone' && f && (
        <path d={f} fill="currentColor" style={{ fillOpacity: 'var(--ml-tone-opacity, 0.28)' }} />
      )}
      {variant === 'tint' && f && <path d={f} fill={accent} />}
      <path d={d} {...stroke} />
    </>
  );
}

function renderStudio(s: StudioGlyph, variant: IconVariant, accent: string, uid: string): ReactNode {
  if (variant === 'pixel') {
    return (
      <>
        <path d={s.p[0]} fill="currentColor" shapeRendering="crispEdges" />
        {s.p[1] && <path d={s.p[1]} fill={accent} shapeRendering="crispEdges" />}
      </>
    );
  }
  const id = `ml-m-${uid}`;
  const defs = (
    <defs>
      <mask id={id} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
        <path d={s.s} fill="#fff" />
        {s.kf && <path d={s.kf} fill="#000" />}
        {s.k && <path d={s.k} fill="none" stroke="#000" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
      </mask>
    </defs>
  );
  const shape = (fill: string) => <rect x="-4" y="-4" width="32" height="32" fill={fill} mask={`url(#${id})`} />;

  if (variant === 'tile') {
    return (
      <>
        {defs}
        <rect width="24" height="24" rx="6.5" fill={accent} />
        <g transform="translate(4.8 4.8) scale(0.6)">
          {shape('#fff')}
          {s.a && <path d={s.a} fill="#fff" fillOpacity={0.6} />}
        </g>
      </>
    );
  }
  if (variant === 'extrude') {
    return (
      <>
        {defs}
        <g transform="translate(-1.2 -1.2)">
          {[2.4, 1.8, 1.2, 0.6].map((o) => (
            <g key={o} transform={`translate(${o} ${o})`}>
              {shape('currentColor')}
              {s.a && <path d={s.a} fill="currentColor" />}
            </g>
          ))}
          {shape(accent)}
          {s.a && (
            <>
              <path d={s.a} fill={accent} />
              <path d={s.a} fill="#fff" fillOpacity={0.45} />
            </>
          )}
        </g>
      </>
    );
  }
  return (
    <>
      {defs}
      {shape('currentColor')}
      {s.a && <path d={s.a} fill={accent} />}
    </>
  );
}

// One low-poly mesh shared by every facet icon, in four shades: light, lighter, dark, darker.
const FACETS: readonly (readonly [string, string, number])[] = /* @__PURE__ */ (() => {
  const px = [-2, 5, 11, 18, 26];
  const jx = [0, 1.4, -1.2, 0.9, -0.8, 1.1, -1.5, 0.6];
  const at = (c: number, r: number): [number, number] => [
    px[c] + (c % 4 ? jx[(c * 3 + r * 5) % 8] : 0),
    px[r] + (r % 4 ? jx[(c * 5 + r * 3 + 2) % 8] : 0)
  ];
  const d = ['', '', '', '', ''];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const a = at(c, r), b = at(c + 1, r), e = at(c + 1, r + 1), f = at(c, r + 1);
      const flip = (r + c) % 2 === 0;
      [flip ? [a, b, e] : [a, b, f], flip ? [a, e, f] : [b, e, f]].forEach((t, i) => {
        const shade = Math.max(0, Math.min(4, Math.round((r + c) * 0.55 + (i ? 1 : -0.4) + ((r * 7 + c * 3) % 3) * 0.6 - 0.4)));
        d[shade] += 'M' + t.map((p) => p.map((n) => Math.round(n * 10) / 10).join(' ')).join('L') + 'z';
      });
    }
  }
  return [[d[0], '#fff', 0.5], [d[1], '#fff', 0.24], [d[3], '#000', 0.16], [d[4], '#000', 0.34]];
})();

function renderPrint([ink, acc]: readonly [string, string], accent: string): ReactNode {
  const bead = (d: string, stroke: string) =>
    d && (
      <>
        <path d={d} stroke={stroke} strokeWidth={1.44} />
        <path d={d} stroke="#fff" strokeOpacity={0.32} strokeWidth={0.36} transform="translate(0 -0.32)" />
      </>
    );
  return (
    <g strokeLinecap="round">
      {bead(ink, 'currentColor')}
      {bead(acc, accent)}
    </g>
  );
}

function renderSketch([pen, hatch]: readonly [string, string], accent: string): ReactNode {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {hatch && <path d={hatch} stroke={accent} strokeWidth={1.15} />}
      <path d={pen} stroke="currentColor" strokeWidth={1.05} />
    </g>
  );
}

function renderWorkshop(s: StudioGlyph, variant: IconVariant, accent: string, uid: string): ReactNode {
  const id = `ml-m-${uid}`;
  const fx = `ml-f-${uid}`;
  const all = '-4';
  const box = { x: all, y: all, width: 32, height: 32 };
  const mask = (
    <mask id={id} maskUnits="userSpaceOnUse" {...box}>
      <path d={s.s} fill="#fff" />
      {s.kf && <path d={s.kf} fill="#000" />}
      {s.k && <path d={s.k} stroke="#000" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
    </mask>
  );
  const masked = `url(#${id})`;

  if (variant === 'facet') {
    const mesh = FACETS.map(([d, fill, o]) => <path key={d} d={d} fill={fill} fillOpacity={o} />);
    return (
      <>
        <defs>
          {mask}
          {s.a && <clipPath id={fx}><path d={s.a} /></clipPath>}
        </defs>
        <g mask={masked}>
          <rect {...box} fill={accent} />
          {mesh}
        </g>
        {s.a && (
          <g clipPath={`url(#${fx})`}>
            <rect {...box} fill="currentColor" />
            {mesh}
          </g>
        )}
      </>
    );
  }

  if (variant === 'clay') {
    // Round the corners off, then light the lump from the top left.
    return (
      <>
        <defs>
          {mask}
          <filter id={fx} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB" {...box}>
            <feGaussianBlur stdDeviation="0.55" />
            <feComponentTransfer><feFuncA type="linear" slope="9" intercept="-3.6" /></feComponentTransfer>
            <feComposite in2="SourceGraphic" operator="over" result="b" />
            <feGaussianBlur in="b" stdDeviation="0.9" />
            <feOffset dx="-1" dy="-1.3" result="o" />
            <feFlood floodColor="#000" floodOpacity="0.42" />
            <feComposite in2="o" operator="out" />
            <feComposite in2="b" operator="in" result="d" />
            <feGaussianBlur in="b" stdDeviation="0.6" />
            <feOffset dx="0.8" dy="1" result="p" />
            <feFlood floodColor="#fff" floodOpacity="0.5" />
            <feComposite in2="p" operator="out" />
            <feComposite in2="b" operator="in" result="l" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="d" /><feMergeNode in="l" /></feMerge>
          </filter>
        </defs>
        <g filter={`url(#${fx})`}><rect {...box} fill={accent} mask={masked} /></g>
        {s.a && <g filter={`url(#${fx})`}><path d={s.a} fill="currentColor" /></g>}
      </>
    );
  }

  if (variant === 'glass') {
    // A see-through pane: deeper colour at the top, a sheen across it and a bright inner edge.
    const glow = `ml-g-${uid}`;
    const sheen = `ml-h-${uid}`;
    const edge = `url(#${fx})`;
    return (
      <>
        <defs>
          {mask}
          <linearGradient id={glow} gradientUnits="userSpaceOnUse" x1="7" y1="1" x2="17" y2="23">
            <stop stopColor={accent} stopOpacity={1} />
            <stop offset="1" stopColor={accent} stopOpacity={0.55} />
          </linearGradient>
          <linearGradient id={sheen} gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="15" y2="15">
            <stop stopColor="#fff" stopOpacity={0.4} />
            <stop offset="1" stopColor="#fff" stopOpacity={0.06} />
          </linearGradient>
          <filter id={fx} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB" {...box}>
            <feMorphology in="SourceAlpha" operator="erode" radius="0.45" result="i" />
            <feFlood floodColor="#fff" floodOpacity="0.6" />
            <feComposite in2="SourceAlpha" operator="in" />
            <feComposite in2="i" operator="out" result="r" />
            <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="r" /></feMerge>
          </filter>
        </defs>
        <g filter={edge}>
          <g mask={masked}>
            <rect {...box} fill="#fff" />
            <rect {...box} fill={`url(#${glow})`} />
            <path d="M-4 -4H22L2 28H-4z" fill={`url(#${sheen})`} />
          </g>
        </g>
        {s.a && <g filter={edge}><path d={s.a} fill="currentColor" fillOpacity={0.85} /></g>}
      </>
    );
  }

  // sticker: a printed shape, a white die-cut border and the shadow it lifts off the page.
  const cut = s.s + s.a;
  return (
    <>
      <defs>{mask}</defs>
      <g transform="translate(2.2 2) scale(0.8)" strokeLinejoin="round">
        <path d={cut} fill="#000" stroke="#000" strokeWidth={5.2} opacity={0.2} transform="translate(0.5 1)" />
        <path d={cut} fill="#fff" stroke="#fff" strokeWidth={4.6} />
        <rect {...box} fill={accent} mask={masked} />
        {s.a && <path d={s.a} fill="currentColor" />}
      </g>
    </>
  );
}

/** Bowline and Soft Cut arrive as two finished shapes: the ink, and the part that does the job. */
function renderBud([ink, acc]: readonly [string, string], accent: string): ReactNode {
  return (
    <>
      {ink && <path d={ink} fill="currentColor" />}
      {acc && <path d={acc} fill={accent} />}
    </>
  );
}

/** Draws one style. Falls back to the line master when a glyph has no drawing for it. */
function render(g: GlyphData, v: IconVariant, accent: string, uid: string, sw?: number | string): [IconVariant, ReactNode] {
  if (v === 'bowline' && g.bowline) return [v, renderBud(g.bowline, accent)];
  if (v === 'softcut' && g.softcut) return [v, renderBud(g.softcut, accent)];
  if (v === 'print' && g.print) return [v, renderPrint(g.print, accent)];
  if (v === 'sketch' && g.sketch) return [v, renderSketch(g.sketch, accent)];
  if (g.studio && !isCore(v) && v !== 'print' && v !== 'sketch' && v !== 'bowline' && v !== 'softcut') {
    return [v, (studioVariants as readonly string[]).includes(v) ? renderStudio(g.studio, v, accent, uid) : renderWorkshop(g.studio, v, accent, uid)];
  }
  const drawn = isCore(v) ? v : 'line';
  return [drawn, renderCore(g, drawn, accent, sw)];
}

/**
 * Builds an icon component from its masters. Every generated icon is made this way,
 * and you can use it for your own glyphs drawn to the same rules.
 */
export function createIcon(displayName: string, glyph: GlyphData): IconComponent {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function MLIcon(props, ref) {
    const {
      size = 24,
      variant = 'line',
      strokeWidth,
      color = 'currentColor',
      accent,
      title,
      className,
      style,
      children,
      ...rest
    } = props;
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const fill = accent ?? DEFAULT_ACCENT;
    const [drawn, art] = render(glyph, variant, fill, uid, strokeWidth);
    const titleId = title ? `ml-t-${uid}` : undefined;
    const a11y = title ? { role: 'img', 'aria-labelledby': titleId } : { 'aria-hidden': true as const };
    const classes = ['ml-icon', `ml-icon-${glyph.name}`, className].filter(Boolean).join(' ');

    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={classes}
        data-variant={drawn}
        style={{ color, overflow: 'visible', flexShrink: 0, ...style }}
        {...a11y}
        {...rest}
      >
        {title && <title id={titleId}>{title}</title>}
        {art}
        {children}
      </svg>
    );
  });
  Icon.displayName = displayName;
  return Icon;
}
