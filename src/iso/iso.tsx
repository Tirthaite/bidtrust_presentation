/**
 * Isometric SVG primitives (30° projection).
 *
 * World axes: +x runs to the lower right, +y to the lower left, +z up.
 * One world unit equals one screen pixel along each axis before projection.
 */
import type { ReactNode, SVGProps } from 'react'

/** Safe subset of <g> attributes passed through by primitives. */
type GAttrs = Pick<SVGProps<SVGGElement>, 'className' | 'style' | 'onClick' | 'onKeyDown' | 'role' | 'tabIndex' | 'opacity' | 'transform' | 'aria-label'>

export const C30 = Math.cos(Math.PI / 6) // 0.866
export const S30 = 0.5

export type Pt = [number, number]

export const P = (x: number, y: number, z = 0): Pt => [(x - y) * C30, (x + y) * S30 - z]
const pts = (list: Pt[]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')

/* ── Colour handling ─────────────────────────────────────────────────── */

export const palette = {
  white: '#FAF9F6',
  sand: '#F2E6DC',
  ink: '#202536',
  slate: '#667085',
  coral: '#F26B4E',
  blue: '#7698ED',
  violet: '#A99BE8',
  mint: '#7CC9AD',
  amber: '#F4CC79',
  red: '#D95757',
  neutral: '#CFC7BB',
  paper: '#FFFFFF',
} as const
export type ToneName = keyof typeof palette

const hex2rgb = (h: string) => {
  let v = h.slice(1)
  if (v.length === 3) v = v.split('').map((c) => c + c).join('')
  const n = parseInt(v, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
export const mix = (a: string, b: string, t: number) => {
  const A = hex2rgb(a)
  const B = hex2rgb(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

export interface Tone {
  top: string
  left: string
  right: string
  stroke: string
}

export const tone = (name: ToneName | string): Tone => {
  const base = (palette as Record<string, string>)[name] ?? name
  if (name === 'paper') return { top: '#FFFFFF', left: '#EFEAE3', right: '#E3DCD2', stroke: '#CBBFB0' }
  return {
    top: mix(base, '#FFFFFF', 0.5),
    left: mix(base, '#FFFFFF', 0.18),
    right: mix(base, '#202536', 0.08),
    stroke: mix(base, '#202536', 0.32),
  }
}

/* ── Primitives ──────────────────────────────────────────────────────── */

interface BoxProps extends GAttrs {
  x?: number
  y?: number
  z?: number
  w: number
  d: number
  h: number
  t?: ToneName | string
  topFill?: string
  sw?: number
  children?: ReactNode
}

/** Box with three visible faces. Children render on top (screen space). */
export function Box({ x = 0, y = 0, z = 0, w, d, h, t = 'neutral', topFill, sw = 1, children, ...rest }: BoxProps) {
  const c = tone(t)
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]
  const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)]
  const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)]
  return (
    <g {...rest}>
      {h > 0 && <polygon points={pts(left)} fill={c.left} stroke={c.stroke} strokeWidth={sw} strokeLinejoin="round" strokeOpacity={0.55} />}
      {h > 0 && <polygon points={pts(right)} fill={c.right} stroke={c.stroke} strokeWidth={sw} strokeLinejoin="round" strokeOpacity={0.55} />}
      <polygon points={pts(top)} fill={topFill ?? c.top} stroke={c.stroke} strokeWidth={sw} strokeLinejoin="round" strokeOpacity={0.55} />
      {children}
    </g>
  )
}

/** Soft ambient shadow under an object footprint. */
export function Shadow({ x = 0, y = 0, w, d, spread = 10, opacity = 0.1 }: { x?: number; y?: number; w: number; d: number; spread?: number; opacity?: number }) {
  const s = spread
  const poly = [P(x - s, y - s), P(x + w + s, y - s), P(x + w + s, y + d + s), P(x - s, y + d + s)]
  return <polygon points={pts(poly)} fill="#202536" opacity={opacity} filter="url(#soft)" />
}

/** Vertical cylinder centred on (cx, cy) in world space. */
export function Cylinder({ cx = 0, cy = 0, z = 0, r, h, t = 'neutral', rings = 0, ...rest }: { cx?: number; cy?: number; z?: number; r: number; h: number; t?: ToneName | string; rings?: number } & GAttrs) {
  const c = tone(t)
  const [sx, sy] = P(cx, cy, z)
  const rx = r * 1.2247
  const ry = r * 0.7071
  const body = `M ${sx - rx} ${sy - h} L ${sx - rx} ${sy} A ${rx} ${ry} 0 0 0 ${sx + rx} ${sy} L ${sx + rx} ${sy - h} Z`
  return (
    <g {...rest}>
      <path d={body} fill={c.left} stroke={c.stroke} strokeOpacity={0.55} />
      <path d={`M ${sx} ${sy - h + ry} L ${sx} ${sy + ry} A ${rx} ${ry} 0 0 0 ${sx + rx} ${sy} L ${sx + rx} ${sy - h} Z`} fill={c.right} opacity={0.6} />
      {Array.from({ length: rings }, (_, i) => {
        const yy = sy - ((i + 1) * h) / (rings + 1)
        return <path key={i} d={`M ${sx - rx} ${yy} A ${rx} ${ry} 0 0 0 ${sx + rx} ${yy}`} fill="none" stroke={c.stroke} strokeOpacity={0.35} />
      })}
      <ellipse cx={sx} cy={sy - h} rx={rx} ry={ry} fill={c.top} stroke={c.stroke} strokeOpacity={0.55} />
    </g>
  )
}

/** Matrix that maps local 2D drawing onto the top (z) plane at world point. */
export const topPlane = (x: number, y: number, z = 0) => {
  const [a, b] = P(x, y, z)
  return `matrix(${C30} ${S30} ${-C30} ${S30} ${a} ${b})`
}
/** Front-left face (plane of constant y), local x along world x, local y down. */
export const leftPlane = (x: number, y: number, z = 0) => {
  const [a, b] = P(x, y, z)
  return `matrix(${C30} ${S30} 0 1 ${a} ${b})`
}
/** Front-right face (plane of constant x), local x along world -y. */
export const rightPlane = (x: number, y: number, z = 0) => {
  const [a, b] = P(x, y, z)
  return `matrix(${C30} ${-S30} 0 1 ${a} ${b})`
}

/** Polyline through world points. */
export function IsoPath({ points, ...rest }: { points: [number, number, number?][] } & Omit<SVGProps<SVGPolylineElement>, 'points'>) {
  return <polyline points={pts(points.map(([x, y, z]) => P(x, y, z ?? 0)))} fill="none" {...rest} />
}
export const isoPathD = (points: [number, number, number?][]) =>
  points.map(([x, y, z], i) => {
    const [a, b] = P(x, y, z ?? 0)
    return `${i ? 'L' : 'M'} ${a.toFixed(1)} ${b.toFixed(1)}`
  }).join(' ')

/* ── Composite objects ───────────────────────────────────────────────── */

/** Flat paper sheet with text lines. */
export function Sheet({ x = 0, y = 0, z = 0, w = 60, d = 80, t = 'paper', lines = 5, accent, ...rest }: { x?: number; y?: number; z?: number; w?: number; d?: number; t?: ToneName | string; lines?: number; accent?: string } & GAttrs) {
  return (
    <g {...rest}>
      <Box x={x} y={y} z={z} w={w} d={d} h={2} t={t} />
      <g transform={topPlane(x, y, z + 2)}>
        {accent && <rect x={6} y={6} width={w * 0.45} height={6} rx={2} fill={accent} />}
        {Array.from({ length: lines }, (_, i) => (
          <rect key={i} x={6} y={(accent ? 18 : 8) + i * ((d - 22) / lines)} width={(w - 12) * (i % 3 === 2 ? 0.6 : 1)} height={3} rx={1.5} fill="#202536" opacity={0.18} />
        ))}
      </g>
    </g>
  )
}

/** Stack of sheets. */
export function Stack({ x = 0, y = 0, z = 0, n = 4, w = 60, d = 80, accent, t = 'paper', ...rest }: { x?: number; y?: number; z?: number; n?: number; w?: number; d?: number; accent?: string; t?: ToneName | string } & GAttrs) {
  return (
    <g {...rest}>
      {Array.from({ length: n }, (_, i) => (
        <Sheet key={i} x={x + (i % 2) * 1.5} y={y - (i % 2) * 1.5} z={z + i * 4} w={w} d={d} t={t} lines={i === n - 1 ? 5 : 0} accent={i === n - 1 ? accent : undefined} />
      ))}
    </g>
  )
}

/** Spreadsheet sheet with a grid. */
export function SpreadsheetObj({ w = 70, d = 70 }: { w?: number; d?: number }) {
  return (
    <g>
      <Box w={w} d={d} h={3} t="paper" />
      <g transform={topPlane(0, 0, 3)}>
        <rect x={4} y={4} width={w - 8} height={10} fill={palette.mint} opacity={0.8} rx={1} />
        {Array.from({ length: 4 }, (_, i) => <line key={'h' + i} x1={4} x2={w - 4} y1={18 + i * 12} y2={18 + i * 12} stroke="#7CC9AD" strokeWidth={1} />)}
        {Array.from({ length: 3 }, (_, i) => <line key={'v' + i} x1={4 + (i + 1) * ((w - 8) / 4)} x2={4 + (i + 1) * ((w - 8) / 4)} y1={14} y2={d - 6} stroke="#7CC9AD" strokeWidth={1} />)}
      </g>
    </g>
  )
}

/** Phone slab with chat bubbles. */
export function ChatObj() {
  return (
    <g>
      <Box w={46} d={84} h={7} t="ink" />
      <g transform={topPlane(0, 0, 7)}>
        <rect x={4} y={4} width={38} height={76} rx={4} fill="#FFFFFF" />
        <rect x={8} y={12} width={24} height={10} rx={4} fill={palette.mint} />
        <rect x={14} y={28} width={24} height={10} rx={4} fill="#EEF0F2" />
        <rect x={8} y={44} width={28} height={14} rx={4} fill={palette.mint} />
        <rect x={16} y={62} width={20} height={8} rx={4} fill="#EEF0F2" />
      </g>
    </g>
  )
}

/** Audio slab with waveform. */
export function WaveObj({ t = 'violet', animated = false }: { t?: ToneName; animated?: boolean }) {
  const bars = [6, 14, 22, 12, 26, 18, 9, 20, 14, 7]
  return (
    <g>
      <Box w={84} d={40} h={8} t={t} />
      <g transform={leftPlane(0, 40, 8)}>
        {bars.map((b, i) => (
          <rect key={i} x={8 + i * 7.2} y={-b - 4} width={3.6} height={b} rx={1.8} fill={palette.ink} opacity={0.55} className={animated ? 'wave-bar' : undefined} style={animated ? { animationDelay: `${i * 0.09}s` } : undefined} />
        ))}
      </g>
    </g>
  )
}

/** Scanned document: slightly rotated sheet with stamp. */
export function ScanObj() {
  return (
    <g>
      <Box w={60} d={80} h={2} t="sand" />
      <g transform={topPlane(0, 0, 2)}>
        <rect x={6} y={8} width={30} height={5} fill="#202536" opacity={0.25} />
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={6} y={20 + i * 9} width={44 - (i % 2) * 12} height={3} fill="#202536" opacity={0.2} />)}
        <circle cx={44} cy={66} r={8} fill="none" stroke={palette.coral} strokeWidth={2} opacity={0.7} />
      </g>
    </g>
  )
}

/** PDF document with a red PDF tab. */
export function PdfObj() {
  return (
    <g>
      <Stack n={3} w={60} d={80} accent={palette.coral} />
    </g>
  )
}

/** Superlinked SIE engine. */
export function Engine({ scale = 1, active = true, label = true, className }: { scale?: number; active?: boolean; label?: boolean; className?: string }) {
  const t = active ? 'coral' : 'neutral'
  return (
    <g transform={`scale(${scale})`} className={className}>
      <Shadow x={-80} y={-80} w={160} d={160} spread={14} opacity={0.12} />
      <Box x={-80} y={-80} w={160} d={160} h={14} t="sand" />
      <Box x={-58} y={-58} w={116} d={116} h={34} z={14} t={t} />
      <g transform={leftPlane(-58, 58, 48)}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={12 + i * 18} y={10} width={8} height={14} rx={2} fill="#FFFFFF" opacity={0.55} />)}
      </g>
      <g transform={rightPlane(58, 58, 48)}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={12 + i * 18} y={10} width={8} height={14} rx={2} fill="#FFFFFF" opacity={0.35} />)}
      </g>
      <Box x={-40} y={-40} w={80} d={80} h={8} z={48} t={active ? 'coral' : 'neutral'} topFill={active ? mix(palette.coral, '#fff', 0.7) : undefined} />
      <g className="engine-core">
        <Cylinder r={22} h={36} z={56} t={t} rings={2} />
        <ellipse cx={0} cy={P(0, 0, 92)[1]} rx={14} ry={8} fill="#FFFFFF" opacity={0.7} />
      </g>
      {label && (
        <g transform={leftPlane(-80, 80, 14)}>
          <text x={14} y={11} className="iso-face-label">SUPERLINKED SIE</text>
        </g>
      )}
    </g>
  )
}

/** Agent workstation: platform + monitor block. */
export function AgentStation({ t = 'blue', label, monitor = true }: { t?: ToneName | string; label?: string; monitor?: boolean }) {
  return (
    <g>
      <Shadow x={-36} y={-36} w={72} d={72} spread={6} opacity={0.1} />
      <Box x={-36} y={-36} w={72} d={72} h={10} t={t} />
      <Box x={-20} y={-20} w={40} d={40} h={22} z={10} t={t} />
      {monitor && (
        <g>
          <Box x={-16} y={-24} w={32} d={4} h={22} z={32} t="ink" />
          <g transform={leftPlane(-16, -20, 54)}>
            <rect x={3} y={3} width={26} height={16} rx={1.5} fill={mix(tone(t).top, '#ffffff', 0.4)} />
          </g>
        </g>
      )}
      {label && (
        <text x={0} y={46} textAnchor="middle" className="svg-label">{label}</text>
      )}
    </g>
  )
}

/** Gate with two pillars and a bar. */
export function Gate({ t = 'neutral', barTone = 'amber', open = false }: { t?: ToneName | string; barTone?: ToneName | string; open?: boolean }) {
  return (
    <g>
      <Shadow x={-50} y={-14} w={100} d={28} spread={6} />
      <Box x={-50} y={-10} w={14} d={20} h={70} t={t} />
      <Box x={36} y={-10} w={14} d={20} h={70} t={t} />
      <g className="gate-bar" style={{ transition: 'transform .6s ease', transformOrigin: `${P(-36, 0, 44)[0]}px ${P(-36, 0, 44)[1]}px`, transform: open ? 'rotate(-28deg)' : 'none' }}>
        <Box x={-36} y={-4} w={72} d={8} h={10} z={44} t={barTone} />
      </g>
    </g>
  )
}

/** Database cylinder. */
export function Database({ t = 'neutral' }: { t?: ToneName | string }) {
  return (
    <g>
      <Cylinder r={26} h={50} t={t} rings={2} />
    </g>
  )
}

/** Paper receipt (purchase order). */
export function Receipt({ t = 'paper', lines = 6 }: { t?: ToneName | string; lines?: number }) {
  return (
    <g>
      <Box w={50} d={78} h={3} t={t} />
      <g transform={topPlane(0, 0, 3)}>
        <rect x={6} y={6} width={22} height={5} rx={2} fill={palette.mint} />
        {Array.from({ length: lines }, (_, i) => <rect key={i} x={6} y={18 + i * 8} width={i === lines - 1 ? 22 : 38} height={2.5} fill="#202536" opacity={0.2} />)}
      </g>
    </g>
  )
}

/** Shared SVG defs: blur filter for soft shadows, arrowheads. Render once per SVG. */
export function IsoDefs({ id = '' }: { id?: string }) {
  return (
    <defs>
      <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <marker id={`arrow${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#667085" />
      </marker>
    </defs>
  )
}

/** Moving data packet along an SVG path (ambient). Hidden under reduced motion. */
export function Packet({ path, color, dur = 3, delay = 0, r = 4 }: { path: string; color: string; dur?: number; delay?: number; r?: number }) {
  return (
    <circle r={r} fill={color} className="packet">
      <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} />
    </circle>
  )
}

/** Isometric floor grid diamond. */
export function FloorGrid({ size = 600, step = 50, x = 0, y = 0 }: { size?: number; step?: number; x?: number; y?: number }) {
  const lines: ReactNode[] = []
  for (let i = 0; i <= size; i += step) {
    lines.push(<IsoPath key={'a' + i} points={[[x + i, y], [x + i, y + size]]} stroke="#202536" strokeOpacity={0.05} />)
    lines.push(<IsoPath key={'b' + i} points={[[x, y + i], [x + size, y + i]]} stroke="#202536" strokeOpacity={0.05} />)
  }
  return <g>{lines}</g>
}
