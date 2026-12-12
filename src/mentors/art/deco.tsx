/**
 * Background decoration for the mentor slides: soft glows, blueprint outlines,
 * technical markers, signal rings, dotted trails and drifting chips.
 *
 * Everything here is deliberately faint and sits behind the scene. Ambient
 * motion uses CSS classes marked `ambient-css`, so it pauses off-screen and
 * stops under reduced motion.
 */
import { useId, type ReactNode } from 'react'
import { INK, P, palette, roundedPath, type Pt } from '../../components/isometric'

const useUid = (p: string) => p + useId().replace(/[^a-zA-Z0-9_-]/g, '')

/** Soft radial glow (no blur filter: a gradient is cheaper to repaint). */
export function Glow({ x, y, rx, ry = rx * 0.62, color = palette.coral, opacity = 0.16, breathe = false }: { x: number; y: number; rx: number; ry?: number; color?: string; opacity?: number; breathe?: boolean }) {
  const id = useUid('glow')
  return (
    <g aria-hidden pointerEvents="none">
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="55%" stopColor={color} stopOpacity={opacity * 0.45} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse className={breathe ? 'm-breathe ambient-css' : undefined} cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
    </g>
  )
}

/** Isometric diamond outline on the ground plane around a screen centre (blueprint anchor). */
export function Blueprint({ c, w, d = w, r = 22, dash = '2 7', opacity = 0.3, color = INK, fill = 'none', double = false }: { c: { x: number; y: number }; w: number; d?: number; r?: number; dash?: string; opacity?: number; color?: string; fill?: string; double?: boolean }) {
  const poly = (k: number): Pt[] => [P(-w / 2 - k, -d / 2 - k), P(w / 2 + k, -d / 2 - k), P(w / 2 + k, d / 2 + k), P(-w / 2 - k, d / 2 + k)].map(([a, b]) => [a + c.x, b + c.y])
  return (
    <g aria-hidden pointerEvents="none" opacity={opacity}>
      <path d={roundedPath(poly(0), r)} fill={fill} stroke={color} strokeWidth={1.2} strokeDasharray={dash} />
      {double && <path d={roundedPath(poly(22), r + 8)} fill="none" stroke={color} strokeWidth={0.8} strokeDasharray="1 9" />}
      {/* corner ticks */}
      {poly(0).map(([a, b], i) => <path key={i} d={`M${a - 6} ${b} H${a + 6} M${a} ${b - 6} V${b + 6}`} stroke={color} strokeWidth={1.2} />)}
    </g>
  )
}

/** Small crosshair registration mark with an optional code. */
export function Mark({ x, y, code, opacity = 0.32 }: { x: number; y: number; code?: string; opacity?: number }) {
  return (
    <g aria-hidden pointerEvents="none" opacity={opacity}>
      <circle cx={x} cy={y} r={5.5} fill="none" stroke={INK} strokeWidth={1} />
      <path d={`M${x - 10} ${y} H${x + 10} M${x} ${y - 10} V${y + 10}`} stroke={INK} strokeWidth={1} />
      {code && <text x={x + 13} y={y + 3.5} className="iso-mono" fontSize={9.5} fill={INK} letterSpacing="0.08em">{code}</text>}
    </g>
  )
}

/** Concentric isometric rings that expand softly (signal / pulse). */
export function Rings({ x, y, r = 34, color = palette.blue, n = 3, opacity = 0.5 }: { x: number; y: number; r?: number; color?: string; n?: number; opacity?: number }) {
  return (
    <g aria-hidden pointerEvents="none" transform={`translate(${x} ${y})`} opacity={opacity}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}><ellipse className="m-ring ambient-css" style={{ animationDelay: `${(i * 2.4) / n}s` }} rx={r * 1.22} ry={r * 0.7} fill="none" stroke={color} strokeWidth={1.6} /></g>
      ))}
    </g>
  )
}

/** Faint dotted trail with travelling dashes. */
export function Trail({ d, color = INK, opacity = 0.35, width = 1.6, arrow = false, slow = false }: { d: string; color?: string; opacity?: number; width?: number; arrow?: boolean; slow?: boolean }) {
  return (
    <g aria-hidden pointerEvents="none" opacity={opacity}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 7" markerEnd={arrow ? 'url(#iso-arrow)' : undefined} />
      <path className={`m-dash ${slow ? 'is-slow' : ''} ambient-css`} d={d} fill="none" stroke={color} strokeWidth={width + 0.6} strokeLinecap="round" strokeDasharray="6 26" />
    </g>
  )
}

/** Small drifting chip (decorative micro-badge). */
export function Chip({ x, y, text, tone = '#fff', dot, delay = 0, size = 10.5, ink = false }: { x: number; y: number; text: string; tone?: string; dot?: string; delay?: number; size?: number; ink?: boolean }) {
  const pad = 8
  const lead = dot ? 11 : 0
  const w = text.length * size * 0.62 + pad * 2 + lead
  const h = size + 10
  return (
    <g aria-hidden pointerEvents="none" transform={`translate(${x} ${y})`}>
      <g className="m-float ambient-css" style={{ animationDelay: `${delay}s` }}>
        <rect x={-w / 2 + 2} y={-h / 2 + 2} width={w} height={h} rx={h / 2} fill={INK} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={ink ? INK : tone} stroke={INK} strokeWidth={1.4} />
        {dot && <circle cx={-w / 2 + pad + 3} cy={0} r={3.2} fill={dot} stroke={ink ? '#fff' : INK} strokeWidth={0.9} />}
        <text x={-w / 2 + pad + lead} y={size * 0.36} className="iso-mono" fontSize={size} fontWeight={700} fill={ink ? '#fff' : INK}>{text}</text>
      </g>
    </g>
  )
}

/** Rubber stamp (rotated outline with text). */
export function Stamp({ x, y, text, color = palette.red, rot = -10, size = 10 }: { x: number; y: number; text: string; color?: string; rot?: number; size?: number }) {
  const w = text.length * size * 0.66 + 14
  const h = size + 10
  return (
    <g aria-hidden pointerEvents="none" transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill="#fff" fillOpacity={0.75} stroke={color} strokeWidth={1.8} />
      <rect x={-w / 2 + 2.5} y={-h / 2 + 2.5} width={w - 5} height={h - 5} rx={2} fill="none" stroke={color} strokeWidth={0.8} />
      <text y={size * 0.36} textAnchor="middle" className="iso-mono" fontSize={size} fontWeight={700} fill={color} letterSpacing="0.1em">{text}</text>
    </g>
  )
}

/** Horizontal scale bar with ticks and a filled run (time ruler). */
export function Ruler({ x0, x1, y, ticks, fill, color, className = '' }: { x0: number; x1: number; y: number; ticks: string[]; fill: number; color: string; className?: string }) {
  const n = ticks.length - 1
  const span = x1 - x0
  return (
    <g aria-hidden pointerEvents="none">
      <path d={`M${x0} ${y} H${x1}`} stroke={INK} strokeWidth={1.4} opacity={0.45} />
      <rect x={x0} y={y - 4} width={span} height={8} rx={4} fill="#fff" stroke={INK} strokeWidth={1.2} opacity={0.9} />
      <g className={className}><rect x={x0} y={y - 4} width={span * fill} height={8} rx={4} fill={color} stroke={INK} strokeWidth={1.2} /></g>
      {ticks.map((t, i) => {
        const x = x0 + (span * i) / n
        return (
          <g key={i} opacity={0.6}>
            <path d={`M${x} ${y + 6} V${y + 12}`} stroke={INK} strokeWidth={1.2} />
            <text x={x} y={y + 24} textAnchor="middle" className="iso-mono" fontSize={10} fill={INK}>{t}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Clips decoration to the viewBox so nothing paints outside the illustration frame. */
export function DecoLayer({ w, y = 0, h, children }: { w: number; y?: number; h: number; children: ReactNode }) {
  const id = useUid('deco')
  return (
    <g className="m-deco" aria-hidden pointerEvents="none">
      <defs><clipPath id={id}><rect x={0} y={y} width={w} height={h} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  )
}
