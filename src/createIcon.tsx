import { forwardRef, useId } from 'react';
import type { ReactNode } from 'react';
import type { GlyphData, IconComponent, IconProps, IconVariant, StudioGlyph } from './types';

export const coreVariants = ['line', 'sharp', 'duotone', 'tint', 'layered'] as const;
export const studioVariants = ['block', 'extrude', 'pixel', 'tile'] as const;

const isStudio = (v: IconVariant): boolean => (studioVariants as readonly string[]).includes(v);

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
    // A studio style asked of a glyph that has no studio master falls back to its line master.
    const studio = isStudio(variant) && glyph.studio ? glyph.studio : undefined;
    const drawn: IconVariant = isStudio(variant) && !studio ? 'line' : variant;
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
        {studio ? renderStudio(studio, drawn, fill, uid) : renderCore(glyph, drawn, fill, strokeWidth)}
        {children}
      </svg>
    );
  });
  Icon.displayName = displayName;
  return Icon;
}
