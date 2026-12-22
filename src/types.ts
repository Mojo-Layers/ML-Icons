import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';

/** Styles drawn from the line masters. */
export type CoreVariant = 'line' | 'sharp' | 'duotone' | 'tint' | 'layered';
/** Styles drawn from the solid and pixel masters. */
export type StudioVariant = 'block' | 'extrude' | 'pixel' | 'tile';
/** Styles with their own material: beads of plastic, pen strokes, facets, clay, glass and vinyl. */
export type WorkshopVariant = 'print' | 'sketch' | 'facet' | 'clay' | 'glass' | 'sticker';
/** The Bud family, after Dibble's mascot: tight corners on the left, a full bowl on the right. */
export type BudVariant = 'bowline' | 'softcut';
export type IconVariant = CoreVariant | StudioVariant | WorkshopVariant | BudVariant;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'color' | 'strokeWidth'> {
  /** Width and height. A number is read as pixels. Defaults to 24. */
  size?: number | string;
  /** One of the seventeen styles. Defaults to `line`. */
  variant?: IconVariant;
  /** Stroke weight for the core styles, on the 24-unit grid. Defaults to `var(--ml-stroke, 2)`. */
  strokeWidth?: number | string;
  /** Ink colour. Defaults to `currentColor`. */
  color?: string;
  /** Accent colour for tint, layered and every studio, workshop and Bud style. Defaults to `var(--ml-accent, #FF5A36)`. */
  accent?: string;
  /** Accessible name. Without it the icon is decorative and hidden from screen readers. */
  title?: string;
}

/** The component type every icon shares. Use it in props that take an icon, in place of `LucideIcon`. */
export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

export interface StudioGlyph {
  /** Solid shape. */
  s: string;
  /** Filled cut-outs. */
  kf: string;
  /** Stroked cut-outs, 1.8 units wide. */
  k: string;
  /** Accent part. */
  a: string;
  /** Pixel masters: ink cells, accent cells. */
  p: readonly [string, string];
}

export interface GlyphData {
  name: string;
  /** Line masters: stroke path, fill path. */
  core: readonly [string, string];
  studio?: StudioGlyph;
  /** Print: ink beads, accent beads. */
  print?: readonly [string, string];
  /** Sketch: pen strokes, hatching. */
  sketch?: readonly [string, string];
  /** Bowline: ink shape, accent shape, both filled. */
  bowline?: readonly [string, string];
  /** Soft Cut: ink shape, accent shape, both filled. */
  softcut?: readonly [string, string];
}
