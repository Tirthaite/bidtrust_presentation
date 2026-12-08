/**
 * Floating technical annotations: neo-brutalist pills anchored to a component.
 * Only verified project figures or clearly conceptual states go in here.
 */
import type { ReactNode } from 'react'
import { INK, palette } from './geometry'

export type PillTone = 'paper' | 'coral' | 'blue' | 'violet' | 'mint' | 'amber' | 'red' | 'ink'

const PILL_FILL: Record<PillTone, string> = {
  paper: '#FFFFFF',
  coral: '#FCD9CF',
  blue: '#DCE5FB',
  violet: '#E7E2FA',
  mint: '#D5EFE5',
  amber: '#FCEBC4',
  red: '#F6D2D2',
  ink: INK,
}
const DOT: Record<PillTone, string> = {
  paper: palette.slate, coral: palette.coral, blue: palette.blue, violet: palette.violet, mint: palette.mint, amber: palette.amber, red: palette.red, ink: palette.coral,
}

/** Approximate text width for layout (mono 11.5px ≈ 6.95px per glyph). */
export const textW = (s: string, size = 11.5, mono = true) => s.length * size * (mono ? 0.605 : 0.55)

export interface PillProps {
  x: number
  y: number
  text: string
  tone?: PillTone
  /** Leading status dot. */
  dot?: boolean
  icon?: ReactNode
  /** Horizontal alignment relative to (x, y). */
  align?: 'start' | 'middle' | 'end'
  size?: number
  /** Optional leader line to an anchor point on the component. */
  anchor?: { x: number; y: number }
  className?: string
  bold?: boolean
}

export function Pill({ x, y, text, tone = 'paper', dot, icon, align = 'middle', size = 11.5, anchor, className = '', bold }: PillProps) {
  const pad = 9
  const lead = (dot ? 12 : 0) + (icon ? 16 : 0)
  const w = textW(text, size) + pad * 2 + lead
  const h = size + 11
  const x0 = align === 'middle' ? x - w / 2 : align === 'end' ? x - w : x
  const dark = tone === 'ink'
  return (
    <g className={`pill-g ${className}`} pointerEvents="none">
      {anchor && <path d={`M${anchor.x} ${anchor.y} L${x} ${y + (anchor.y > y ? h / 2 : -h / 2)}`} stroke={INK} strokeWidth={1.2} strokeDasharray="2 3" />}
      {anchor && <circle cx={anchor.x} cy={anchor.y} r={2.6} fill={INK} />}
      <rect x={x0 + 2} y={y - h / 2 + 2} width={w} height={h} rx={h / 2} fill={INK} />
      <rect x={x0} y={y - h / 2} width={w} height={h} rx={h / 2} fill={PILL_FILL[tone]} stroke={INK} strokeWidth={1.6} />
      {dot && <circle cx={x0 + pad + 3.5} cy={y} r={3.5} fill={DOT[tone]} stroke={dark ? '#fff' : INK} strokeWidth={1} />}
      {icon && <g transform={`translate(${x0 + pad + (dot ? 12 : 0)} ${y - 6.5})`}>{icon}</g>}
      <text x={x0 + pad + lead} y={y + size * 0.36} className="iso-mono" fontSize={size} fontWeight={bold ? 700 : 500} fill={dark ? '#fff' : INK}>{text}</text>
    </g>
  )
}

/** Small numbered "?" or status badge sitting above a component. */
export function Badge({ x, y, label, tone = 'paper' }: { x: number; y: number; label: string; tone?: PillTone }) {
  const w = Math.max(22, textW(label, 11) + 12)
  return (
    <g pointerEvents="none">
      <rect x={x - w / 2 + 2} y={y - 9} width={w} height={20} rx={10} fill={INK} />
      <rect x={x - w / 2} y={y - 11} width={w} height={20} rx={10} fill={PILL_FILL[tone]} stroke={INK} strokeWidth={1.6} />
      <text x={x} y={y + 3} textAnchor="middle" className="iso-mono" fontSize={11} fontWeight={700} fill={tone === 'ink' ? '#fff' : INK}>{label}</text>
    </g>
  )
}

/** Card-style annotation with a title row and monospace lines. */
export function Note({ x, y, title, lines, w = 220, tone = 'paper', hl }: { x: number; y: number; title: string; lines: string[]; w?: number; tone?: PillTone; hl?: number }) {
  const lh = 17
  const h = 30 + lines.length * lh + 6
  return (
    <g pointerEvents="none" className="note-g">
      <rect x={x + 3} y={y + 3} width={w} height={h} rx={10} fill={INK} />
      <rect x={x} y={y} width={w} height={h} rx={10} fill={PILL_FILL[tone] === INK ? '#fff' : '#FFFDF9'} stroke={INK} strokeWidth={1.8} />
      <text x={x + 12} y={y + 19} className="iso-mono" fontSize={10.5} fontWeight={700} letterSpacing="0.08em" fill={INK}>{title.toUpperCase()}</text>
      <path d={`M${x + 10} ${y + 27} H${x + w - 10}`} stroke={INK} strokeOpacity={0.2} />
      {lines.map((l, i) => (
        <g key={i}>
          {hl === i && <rect x={x + 7} y={y + 31 + i * lh} width={w - 14} height={lh - 1} rx={4} fill={PILL_FILL[tone]} />}
          <text x={x + 12} y={y + 44 + i * lh} className="iso-mono" fontSize={11.5} fill={INK} fontWeight={hl === i ? 700 : 400}>{l}</text>
        </g>
      ))}
    </g>
  )
}

/**
 * Greedy collision avoidance for a set of pill positions. Moves later items
 * vertically until their boxes no longer overlap earlier ones.
 */
export function layoutLabels<T extends { x: number; y: number; text: string; align?: PillProps['align'] }>(items: T[], gap = 4): T[] {
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = []
  return items.map((it) => {
    const w = textW(it.text) + 18
    const h = 22.5
    const x0 = it.align === 'end' ? it.x - w : it.align === 'start' ? it.x : it.x - w / 2
    let y = it.y
    for (let guard = 0; guard < 20; guard++) {
      const hit = placed.find((p) => x0 < p.x1 && x0 + w > p.x0 && y - h / 2 < p.y1 + gap && y + h / 2 > p.y0 - gap)
      if (!hit) break
      y = hit.y1 + gap + h / 2
    }
    placed.push({ x0, x1: x0 + w, y0: y - h / 2, y1: y + h / 2 })
    return { ...it, y }
  })
}
