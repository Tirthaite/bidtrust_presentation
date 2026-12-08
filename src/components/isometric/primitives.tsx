/**
 * Isometric primitives. Every object in the presentation is composed from these,
 * so stroke weight, corner radius, face shading and shadows stay identical.
 */
import { useId, type ReactNode, type SVGProps } from 'react'
import { INK, P, SW_IN, SW_OUT, palette, pathOf, roundedPath, tone, type Pt, type ToneName } from './geometry'

export type GAttrs = Pick<SVGProps<SVGGElement>, 'className' | 'style' | 'onClick' | 'onKeyDown' | 'onMouseEnter' | 'onMouseLeave' | 'onFocus' | 'onBlur' | 'role' | 'tabIndex' | 'opacity' | 'transform' | 'aria-label' | 'aria-pressed'> & { 'data-focus'?: string; 'data-cue'?: string }

const useSafeId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, '')

interface BlockGeom { x?: number; y?: number; z?: number; w: number; d: number; h: number }

const corners = ({ x = 0, y = 0, z = 0, w, d, h }: BlockGeom) => {
  const At = P(x, y, z + h), Bt = P(x + w, y, z + h), Ct = P(x + w, y + d, z + h), Dt = P(x, y + d, z + h)
  const Bb = P(x + w, y, z), Cb = P(x + w, y + d, z), Db = P(x, y + d, z)
  return { At, Bt, Ct, Dt, Bb, Cb, Db }
}

/* ── Sharp prism ───────────────────────────────────────────────────── */

export interface PrismProps extends BlockGeom, GAttrs {
  t?: ToneName | string
  topFill?: string
  leftFill?: string
  rightFill?: string
  sw?: number
  stroke?: string
  children?: ReactNode
}

/** Box with three visible faces and an ink outline. */
export function Prism({ x = 0, y = 0, z = 0, w, d, h, t = 'neutral', topFill, leftFill, rightFill, sw = SW_OUT, stroke = INK, children, ...rest }: PrismProps) {
  const c = tone(t)
  const k = corners({ x, y, z, w, d, h })
  const top = [k.At, k.Bt, k.Ct, k.Dt]
  return (
    <g {...rest}>
      {h > 0 && <path d={pathOf([k.Dt, k.Ct, k.Cb, k.Db])} fill={leftFill ?? c.left} />}
      {h > 0 && <path d={pathOf([k.Ct, k.Bt, k.Bb, k.Cb])} fill={rightFill ?? c.right} />}
      <path d={pathOf(top)} fill={topFill ?? c.top} />
      {h > 0 && <path d={pathOf([k.Dt, k.Ct, k.Bt], false) + ` M${k.Ct[0]} ${k.Ct[1]} L${k.Cb[0]} ${k.Cb[1]}`} fill="none" stroke={stroke} strokeWidth={SW_IN * (sw / SW_OUT)} strokeLinejoin="round" strokeLinecap="round" />}
      <path d={pathOf(h > 0 ? [k.At, k.Bt, k.Bb, k.Cb, k.Db, k.Dt] : top)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      {children}
    </g>
  )
}

/* ── Rounded block (soft cube) ─────────────────────────────────────── */

export interface RoundBlockProps extends PrismProps {
  r?: number
}

/** Isometric block with rounded silhouette and rounded top — the signature service shape. */
export function RoundBlock({ x = 0, y = 0, z = 0, w, d, h, r = 12, t = 'neutral', topFill, leftFill, rightFill, sw = SW_OUT, stroke = INK, children, ...rest }: RoundBlockProps) {
  const id = useSafeId('rb')
  const c = tone(t)
  const k = corners({ x, y, z, w, d, h })
  const sil = roundedPath([k.At, k.Bt, k.Bb, k.Cb, k.Db, k.Dt], r)
  // front edges of the top face, softly rounded at the front corner
  const rr = Math.min(r * 0.8, 10)
  const toward = (a: Pt, b: Pt, dist: number): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [a[0] + ((b[0] - a[0]) * dist) / l, a[1] + ((b[1] - a[1]) * dist) / l]
  }
  const c1 = toward(k.Ct, k.Dt, rr), c2 = toward(k.Ct, k.Bt, rr)
  const front = `M${k.Dt[0]} ${k.Dt[1]} L${c1[0]} ${c1[1]} Q${k.Ct[0]} ${k.Ct[1] + rr * 0.35} ${c2[0]} ${c2[1]} L${k.Bt[0]} ${k.Bt[1]}`
  const edgeStart = k.Ct[1] + Math.min(rr * 0.6, h / 3)
  return (
    <g {...rest}>
      <clipPath id={id}><path d={sil} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={pathOf([k.Dt, k.Ct, k.Cb, k.Db])} fill={leftFill ?? c.left} />
        <path d={pathOf([k.Ct, k.Bt, k.Bb, k.Cb])} fill={rightFill ?? c.right} />
        <path d={pathOf([k.At, k.Bt, k.Ct, k.Dt])} fill={topFill ?? c.top} />
        <path d={front + ` L${k.Bt[0] + 60} ${k.Bt[1] - 60} L${k.Dt[0] - 60} ${k.Dt[1] - 60} Z`} fill={topFill ?? c.top} />
      </g>
      {h > 0 && <path d={front} fill="none" stroke={stroke} strokeWidth={SW_IN * (sw / SW_OUT)} strokeLinejoin="round" strokeLinecap="round" />}
      {h > 0 && <path d={`M${k.Ct[0]} ${edgeStart} L${k.Cb[0]} ${k.Cb[1] - r * 0.4}`} stroke={stroke} strokeWidth={SW_IN * (sw / SW_OUT)} strokeLinecap="round" />}
      <path d={sil} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      {children}
    </g>
  )
}

/** Low rounded base plate that grounds an object. */
export function Plate({ x = 0, y = 0, z = 0, w, d, h = 8, r = 14, t = 'paper', ...rest }: Partial<BlockGeom> & { w: number; d: number; r?: number; t?: ToneName | string } & GAttrs) {
  return <RoundBlock x={x} y={y} z={z} w={w} d={d} h={h} r={r} t={t} {...rest} />
}

/* ── Cylinder ──────────────────────────────────────────────────────── */

export function Cyl({ cx = 0, cy = 0, z = 0, r, h, t = 'neutral', rings = 0, topFill, sw = SW_OUT, children, ...rest }: { cx?: number; cy?: number; z?: number; r: number; h: number; t?: ToneName | string; rings?: number; topFill?: string; sw?: number; children?: ReactNode } & GAttrs) {
  const c = tone(t)
  const [sx, sy] = P(cx, cy, z)
  const rx = r * 1.2247
  const ry = r * 0.7071
  const body = `M${sx - rx} ${sy - h} L${sx - rx} ${sy} A${rx} ${ry} 0 0 0 ${sx + rx} ${sy} L${sx + rx} ${sy - h} Z`
  const shade = `M${sx + rx * 0.25} ${sy - h + ry * 0.97} L${sx + rx * 0.25} ${sy + ry * 0.97} A${rx} ${ry} 0 0 0 ${sx + rx} ${sy} L${sx + rx} ${sy - h} A${rx} ${ry} 0 0 1 ${sx + rx * 0.25} ${sy - h + ry * 0.97} Z`
  return (
    <g {...rest}>
      <path d={body} fill={c.left} />
      <path d={shade} fill={c.right} />
      {Array.from({ length: rings }, (_, i) => {
        const yy = sy - ((i + 1) * h) / (rings + 1)
        return <path key={i} d={`M${sx - rx} ${yy} A${rx} ${ry} 0 0 0 ${sx + rx} ${yy}`} fill="none" stroke={INK} strokeWidth={SW_IN} />
      })}
      <path d={body} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <ellipse cx={sx} cy={sy - h} rx={rx} ry={ry} fill={topFill ?? c.top} stroke={INK} strokeWidth={sw} />
      {children}
    </g>
  )
}

/* ── Shadow & defs ─────────────────────────────────────────────────── */

/** Soft contact shadow, cast toward the lower right (light from upper left). */
export function Shadow({ x = 0, y = 0, w, d, spread = 6, opacity = 0.14, round }: { x?: number; y?: number; w: number; d: number; spread?: number; opacity?: number; round?: boolean }) {
  const s = spread
  const poly: Pt[] = [P(x - s + 6, y - s), P(x + w + s + 10, y - s), P(x + w + s + 10, y + d + s + 4), P(x - s + 6, y + d + s + 4)]
  // Two flat layers instead of a blur filter: cheaper to repaint every frame.
  const inner: Pt[] = [P(x + 4, y), P(x + w + 6, y), P(x + w + 6, y + d + 2), P(x + 4, y + d + 2)]
  return (
    <g pointerEvents="none">
      <path d={roundedPath(poly, round ? 22 : 10)} fill={INK} opacity={opacity * 0.45} />
      <path d={roundedPath(inner, round ? 16 : 6)} fill={INK} opacity={opacity * 0.6} />
    </g>
  )
}

/** Shared definitions. Render once per SVG. */
export function IsoDefs() {
  return (
    <defs>
      <filter id="iso-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
      <radialGradient id="iso-glow"><stop offset="0%" stopColor={palette.coral} stopOpacity="0.22" /><stop offset="100%" stopColor={palette.coral} stopOpacity="0" /></radialGradient>
      <marker id="iso-arrow" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse" markerUnits="strokeWidth">
        <path d="M1 1 L9 5 L1 9 Z" fill={INK} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      </marker>
      <marker id="iso-arrow-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse" markerUnits="strokeWidth">
        <path d="M1 1 L9 5 L1 9 Z" fill={palette.red} stroke={palette.red} strokeWidth="1" strokeLinejoin="round" />
      </marker>
    </defs>
  )
}

/* ── Environment ───────────────────────────────────────────────────── */

/** Isometric ground grid drawn with one SVG pattern and faded at the edges. */
export function GroundGrid({ x = 0, y = 0, w = 1400, h = 900, step = 40, origin = [0, 0], opacity = 0.32 }: { x?: number; y?: number; w?: number; h?: number; step?: number; origin?: [number, number]; opacity?: number }) {
  const id = useSafeId('gg')
  const [ox, oy] = origin
  return (
    <g aria-hidden pointerEvents="none">
      <defs>
        <pattern id={`${id}p`} width={step} height={step} patternUnits="userSpaceOnUse" patternTransform={`matrix(0.866 0.5 -0.866 0.5 ${ox} ${oy})`}>
          <path d={`M${step} 0 L0 0 0 ${step}`} fill="none" stroke={palette.grid} strokeWidth={0.9} />
          <path d={`M${step / 2} 0 L${step / 2} ${step} M0 ${step / 2} L${step} ${step / 2}`} fill="none" stroke={palette.grid} strokeWidth={0.4} opacity={0.6} />
        </pattern>
        <radialGradient id={`${id}g`} cx="50%" cy="50%" r="62%">
          <stop offset="55%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}m`}><rect x={x} y={y} width={w} height={h} fill={`url(#${id}g)`} /></mask>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}p)`} opacity={opacity} mask={`url(#${id}m)`} />
    </g>
  )
}

/** Dashed footprint on the ground (landing spot, queue lane, held area). */
export function Footprint({ x = 0, y = 0, z = 0, w, d, r = 12, color = INK, dash = '6 5', fill = 'none', opacity = 0.55 }: { x?: number; y?: number; z?: number; w: number; d: number; r?: number; color?: string; dash?: string; fill?: string; opacity?: number }) {
  const poly: Pt[] = [P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]
  return <path d={roundedPath(poly, r)} fill={fill} stroke={color} strokeWidth={1.5} strokeDasharray={dash} opacity={opacity} />
}

/** Upright text label centred at a screen point (used on block fronts). */
export function FaceText({ x, y, lines, size = 13, weight = 700, color = INK, mono = true }: { x: number; y: number; lines: string[]; size?: number; weight?: number; color?: string; mono?: boolean }) {
  return (
    <text x={x} y={y - ((lines.length - 1) * size * 1.1) / 2} textAnchor="middle" className={mono ? 'iso-mono' : 'iso-sans'} fontSize={size} fontWeight={weight} fill={color} pointerEvents="none">
      {lines.map((l, i) => <tspan key={i} x={x} dy={i ? size * 1.15 : 0} fontWeight={i ? 500 : weight} fontSize={i ? size * 0.86 : size}>{l}</tspan>)}
    </text>
  )
}
