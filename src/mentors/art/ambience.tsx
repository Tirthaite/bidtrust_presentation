/**
 * Ambient background system for the mentor slides.
 *
 * A 1600 × 900 stage scaled to cover each slide, composed from reusable layers
 * (grid drift, guide paths with comets, particles, orbits, wireframes,
 * networks, circuits, scan beams, spotlights, pulses, locks). Each slide picks a
 * preset so it has its own mood within one visual language.
 *
 * Performance: everything static is drawn once into a single SVG that never
 * animates. Everything that moves is a small HTML element animated only with
 * transform, opacity or offset-distance, so the browser composites it on the
 * GPU instead of repainting the slide. Animations pause while the slide is
 * off-screen (.is-offscreen) and stop for reduced motion.
 */
import { useId, type CSSProperties, type ReactNode } from 'react'
import { INK, palette } from '../../components/isometric'

const VW = 1600, VH = 900
const useAmbId = (p: string) => p + useId().replace(/[^a-zA-Z0-9_-]/g, '')
const css = (o: Record<string, string | number>) => o as CSSProperties

/* ── Deterministic pseudo-random (stable across renders) ───────────── */
const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/* ── Particle shapes (24 × 24 icon, centred) ───────────────────────── */
export type Shape = 'doc' | 'cube' | 'dot' | 'chunk' | 'token' | 'lock' | 'stamp'

function Icon({ s, color }: { s: Shape; color: string }) {
  const body = (() => {
    switch (s) {
      case 'doc': return <g><path d="M-6 -8 H3 L7 -4 V8 H-6 Z" fill="#fff" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" /><path d="M-3 -3 H4 M-3 0 H4 M-3 3 H2" stroke={color} strokeWidth={1.2} strokeLinecap="round" /></g>
      case 'cube': return <g stroke={INK} strokeWidth={1} strokeLinejoin="round"><path d="M0 -7 L6 -3.5 L0 0 L-6 -3.5 Z" fill="#fff" /><path d="M-6 -3.5 L0 0 V7 L-6 3.5 Z" fill={color} /><path d="M6 -3.5 L0 0 V7 L6 3.5 Z" fill={color} opacity={0.7} /></g>
      case 'dot': return <circle r={2.6} fill={color} />
      case 'chunk': return <g><rect x={-8} y={-5} width={16} height={10} rx={2} fill="#fff" stroke={INK} strokeWidth={1} /><rect x={-5} y={-2} width={10} height={1.6} rx={0.8} fill={color} /><rect x={-5} y={1.2} width={6} height={1.6} rx={0.8} fill={INK} opacity={0.4} /></g>
      case 'token': return <rect x={-5} y={-2.5} width={10} height={5} rx={2.5} fill={color} stroke={INK} strokeWidth={0.8} />
      case 'lock': return <g><path d="M-3.5 -2 V-5 A3.5 3.5 0 0 1 3.5 -5 V-2" fill="none" stroke={INK} strokeWidth={1.4} /><rect x={-5} y={-2} width={10} height={8} rx={1.8} fill={color} stroke={INK} strokeWidth={1.1} /></g>
      case 'stamp': return <g transform="rotate(-12)"><rect x={-9} y={-4.5} width={18} height={9} rx={1.5} fill="none" stroke={color} strokeWidth={1.4} /><path d="M-5 0 H5" stroke={color} strokeWidth={1.4} /></g>
    }
  })()
  return <svg width={24} height={24} viewBox="-12 -12 24 24" aria-hidden>{body}</svg>
}

/** An absolutely positioned live element at a stage point. */
function At({ x, y, className, style, children }: { x: number; y: number; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return <div className="amb-at" style={{ left: x, top: y }}><div className={`${className ?? ''} ambient-css`} style={style}>{children}</div></div>
}

/* ── Layer specs ───────────────────────────────────────────────────── */

export interface PathSpec { d: string; color?: string; speed?: number; width?: number; opacity?: number; comets?: number }
export interface ParticleSpec { n: number; shape: Shape; color?: string; area: [number, number, number, number]; move: [number, number]; dur: [number, number]; seed?: number; scale?: [number, number]; opacity?: number; jitter?: boolean }

export type Layer =
  | { kind: 'grid'; opacity?: number; dur?: number; color?: string }
  | { kind: 'paths'; paths: PathSpec[] }
  | { kind: 'particles'; spec: ParticleSpec }
  | { kind: 'orbit'; x: number; y: number; r: number; color?: string; dur?: number; reverse?: boolean; opacity?: number }
  | { kind: 'wire'; at: [number, number, number][]; color?: string }
  | { kind: 'network'; cols: number; rows: number; area: [number, number, number, number]; color?: string; opacity?: number; seed?: number }
  | { kind: 'circuit'; traces: string[]; color?: string }
  | { kind: 'scan'; area: [number, number, number, number]; color?: string; dur?: number }
  | { kind: 'pulse'; x: number; y: number; r: number; color: string; dur?: number; delay?: number; opacity?: number }
  | { kind: 'spots'; xs: number[]; y0: number; y1: number; color?: string; dur?: number }
  | { kind: 'locks'; x: number; ys: number[]; color?: string }

/* Each layer has a static part (drawn once into the shared SVG) and a live part (HTML). */

function networkPoints(l: Extract<Layer, { kind: 'network' }>) {
  const r = rng(l.seed ?? 3)
  const [x0, y0, x1, y1] = l.area
  const pts = Array.from({ length: l.cols * l.rows }, (_, i) => {
    const c = i % l.cols, w = Math.floor(i / l.cols)
    return { c, x: x0 + ((x1 - x0) * (c + 0.5 + (r() - 0.5) * 0.5)) / l.cols, y: y0 + ((y1 - y0) * (w + 0.5 + (r() - 0.5) * 0.5)) / l.rows }
  })
  const links: [number, number][] = []
  pts.forEach((_p, i) => {
    const right = i % l.cols < l.cols - 1 ? i + 1 : -1
    const down = i + l.cols < pts.length ? i + l.cols : -1
    if (right >= 0) links.push([i, right])
    if (down >= 0 && r() > 0.45) links.push([i, down])
    if (right >= 0 && down >= 0 && r() > 0.7) links.push([i, down + 1])
  })
  return { pts, links }
}

function StaticLayer({ l, gridId }: { l: Layer; gridId: string }): ReactNode {
  switch (l.kind) {
    case 'grid': {
      const step = 48
      return (
        <g opacity={l.opacity ?? 0.1}>
          <defs><pattern id={gridId} width={step} height={step} patternUnits="userSpaceOnUse" patternTransform="matrix(0.866 0.5 -0.866 0.5 0 0)"><path d={`M${step} 0 L0 0 0 ${step}`} fill="none" stroke={l.color ?? palette.grid} strokeWidth={1} /></pattern></defs>
          <rect width={VW} height={VH} fill={`url(#${gridId})`} />
        </g>
      )
    }
    case 'pulse': return (
      <g>
        <defs><radialGradient id={`${gridId}p`}><stop offset="0" stopColor={l.color} stopOpacity={l.opacity ?? 0.18} /><stop offset="1" stopColor={l.color} stopOpacity={0} /></radialGradient></defs>
        <ellipse cx={l.x} cy={l.y} rx={l.r} ry={l.r * 0.6} fill={`url(#${gridId}p)`} />
      </g>
    )
    case 'paths': return l.paths.map((p, i) => (
      <g key={i} opacity={p.opacity ?? 0.5}>
        <path d={p.d} fill="none" stroke={p.color ?? palette.blue} strokeWidth={(p.width ?? 1.2) * 5} strokeLinecap="round" opacity={0.1} />
        <path d={p.d} fill="none" stroke={p.color ?? INK} strokeWidth={p.width ?? 1.2} strokeDasharray="1 8" strokeLinecap="round" opacity={0.7} />
      </g>
    ))
    case 'network': {
      const { pts, links } = networkPoints(l)
      return (
        <g opacity={l.opacity ?? 0.35}>
          {links.map(([a, b], i) => <path key={i} d={`M${pts[a].x.toFixed(1)} ${pts[a].y.toFixed(1)} L${pts[b].x.toFixed(1)} ${pts[b].y.toFixed(1)}`} stroke={l.color ?? palette.blue} strokeWidth={0.9} opacity={0.55} />)}
          {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={2.6} fill="#fff" stroke={l.color ?? palette.blue} strokeWidth={1.2} />)}
        </g>
      )
    }
    case 'circuit': return (
      <g opacity={0.3}>
        {l.traces.map((d, i) => <path key={i} d={d} fill="none" stroke={l.color ?? palette.blue} strokeWidth={1.1} />)}
        {l.traces.map((d, i) => { const m = /M(-?[\d.]+) (-?[\d.]+)/.exec(d); return m ? <rect key={`p${i}`} x={+m[1] - 3} y={+m[2] - 3} width={6} height={6} rx={1} fill="#fff" stroke={l.color ?? palette.blue} strokeWidth={1.1} /> : null })}
      </g>
    )
    case 'locks': return <path d={`M${l.x} ${l.ys[0] - 40} V${l.ys[l.ys.length - 1] + 40}`} stroke={l.color ?? palette.amber} strokeWidth={1.4} strokeDasharray="6 6" opacity={0.5} />
    default: return null
  }
}

function LiveLayer({ l }: { l: Layer; gridId: string }): ReactNode {
  const P = palette
  switch (l.kind) {
    case 'grid': return null
    case 'paths': return l.paths.flatMap((p, i) => Array.from({ length: p.comets ?? 1 }, (_, k) => (
      <div key={`${i}-${k}`} className="amb-comet ambient-css" style={css({ offsetPath: `path('${p.d}')`, '--dur': `${p.speed ?? 3}s`, animationDelay: `${-(k / (p.comets ?? 1)) * (p.speed ?? 3) - i * 0.6}s`, '--c': p.color ?? P.blue, opacity: Math.min(1, (p.opacity ?? 0.5) * 1.6) })} />
    )))
    case 'particles': {
      const sp = l.spec
      const r = rng(sp.seed ?? 7)
      const [x0, y0, x1, y1] = sp.area
      const [s0, s1] = sp.scale ?? [0.9, 1.3]
      return Array.from({ length: sp.n }, (_, i) => {
        const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0)
        const dur = sp.dur[0] + r() * (sp.dur[1] - sp.dur[0])
        const k = 0.7 + r() * 0.6
        const sc = s0 + r() * (s1 - s0)
        return (
          <At key={i} x={x} y={y} className={sp.jitter ? 'amb-jitter' : 'amb-drift'} style={css({ '--dx': `${sp.move[0] * k}px`, '--dy': `${sp.move[1] * k}px`, '--dur': `${dur.toFixed(2)}s`, '--s': sc.toFixed(2), '--o': sp.opacity ?? 0.7, animationDelay: `${(-r() * dur).toFixed(2)}s` })}>
            <Icon s={sp.shape} color={sp.color ?? P.blue} />
          </At>
        )
      })
    }
    case 'orbit': {
      const c = l.color ?? INK, r = l.r
      return (
        <At x={l.x} y={l.y} className="amb-orbit" style={css({ opacity: l.opacity ?? 0.22 })}>
          <div className="amb-spin ambient-css" style={css({ '--dur': `${l.dur ?? 60}s`, animationDirection: l.reverse ? 'reverse' : 'normal' })}>
            <svg width={r * 2 + 12} height={r * 2 + 12} viewBox={`${-r - 6} ${-r - 6} ${r * 2 + 12} ${r * 2 + 12}`} aria-hidden>
              <circle r={r} fill="none" stroke={c} strokeWidth={1.4} strokeDasharray={`${r * 0.9} ${r * 0.35} 2 ${r * 0.35}`} />
              <circle r={r * 0.82} fill="none" stroke={c} strokeWidth={0.9} strokeDasharray="1 9" />
              <circle cx={r} cy={0} r={4} fill={c} />
            </svg>
          </div>
        </At>
      )
    }
    case 'wire': return l.at.map(([x, y, s], i) => {
      const a = 0.866 * s, b = 0.5 * s
      return (
        <At key={i} x={x} y={y} className="amb-bob" style={css({ animationDelay: `${-i * 1.7}s`, opacity: 0.28 })}>
          <svg width={s * 2 + 8} height={s * 2 + 8} viewBox={`${-s - 4} ${-s - 4} ${s * 2 + 8} ${s * 2 + 8}`} fill="none" stroke={l.color ?? INK} strokeWidth={1.1} strokeLinejoin="round" aria-hidden>
            <path d={`M0 ${-s} L${a} ${-s + b} L0 ${-s + 2 * b} L${-a} ${-s + b} Z M${-a} ${-s + b} V${b} L0 ${2 * b} L${a} ${b} V${-s + b} M0 ${-s + 2 * b} V${2 * b}`} />
            <path d={`M${-a} ${b} L0 0 L${a} ${b} M0 0 V${-s}`} strokeDasharray="2 4" opacity={0.6} />
          </svg>
        </At>
      )
    })
    case 'network': {
      const { pts } = networkPoints(l)
      return pts.map((p, i) => <At key={i} x={p.x} y={p.y} className="amb-node" style={css({ animationDelay: `${(p.c * 0.28).toFixed(2)}s`, '--c': l.color ?? P.blue })} />)
    }
    case 'circuit': return l.traces.map((d, i) => (
      <div key={i} className="amb-comet is-square ambient-css" style={css({ offsetPath: `path('${d}')`, '--dur': `${4 + (i % 3)}s`, animationDelay: `${-i * 1.3}s`, '--c': l.color ?? P.blue, opacity: 0.8 })} />
    ))
    case 'scan': {
      const [x0, y0, x1, y1] = l.area
      return (
        <div className="amb-scanbox" style={{ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }}>
          <div className="amb-sweep ambient-css" style={css({ '--dx': `${x1 - x0 + 120}px`, '--dur': `${l.dur ?? 7}s`, '--c': l.color ?? P.violet })} />
        </div>
      )
    }
    case 'pulse': return null
    case 'spots': return l.xs.map((x, i) => (
      <div key={i} className="amb-spot ambient-css" style={css({ left: x - 200, top: l.y0, width: 400, height: l.y1 - l.y0, '--c': l.color ?? P.amber, '--dur': `${l.dur ?? 9}s`, animationDelay: `${(i * (l.dur ?? 9)) / l.xs.length}s` })} />
    ))
    case 'locks': return l.ys.map((y, i) => (
      <At key={i} x={l.x} y={y} className="amb-lock" style={css({ animationDelay: `${i * 0.8}s` })}><Icon s="lock" color={l.color ?? P.amber} /></At>
    ))
  }
}

/* ── Presets: one mood per slide ───────────────────────────────────── */

export interface Preset { mood: string; layers: Layer[]; /** Where the headline sits; presets keep motion out of that area. */ calm?: 'left' | 'center' }

const P = palette
export const PRESETS: Record<string, Preset> = {
  // Speed vs delay: quick bright streams on the left, slow amber drift on the right.
  contradiction: {
    mood: 'speed vs delay',
    layers: [
      { kind: 'grid', dur: 18 },
      { kind: 'pulse', x: 380, y: 620, r: 520, color: P.blue, opacity: 0.12, dur: 4 },
      { kind: 'pulse', x: 1240, y: 640, r: 520, color: '#E39A72', opacity: 0.1, dur: 9 },
      { kind: 'paths', paths: [
        { d: 'M-40 520 C 200 430, 420 610, 760 500', color: P.blue, speed: 1.4, comets: 2 },
        { d: 'M-40 700 C 240 640, 480 760, 760 650', color: P.mint, speed: 1.1, comets: 2 },
        { d: 'M-40 850 C 260 800, 520 880, 760 800', color: P.violet, speed: 1.7, comets: 2 },
        { d: 'M840 520 C 1060 470, 1300 600, 1640 540', color: P.amber, speed: 11 },
        { d: 'M840 760 C 1100 720, 1320 820, 1640 760', color: P.coral, speed: 14 },
      ] },
      { kind: 'particles', spec: { n: 10, shape: 'dot', color: P.blue, area: [20, 360, 700, 880], move: [220, -40], dur: [1.8, 3.2], seed: 11, opacity: 0.8 } },
      { kind: 'particles', spec: { n: 4, shape: 'cube', color: P.violet, area: [40, 380, 640, 860], move: [120, -60], dur: [4, 6], seed: 12, scale: [1, 1.5] } },
      { kind: 'particles', spec: { n: 6, shape: 'doc', color: P.coral, area: [900, 380, 1560, 860], move: [24, 40], dur: [14, 20], seed: 13, scale: [1.1, 1.5] } },
      { kind: 'particles', spec: { n: 3, shape: 'stamp', color: P.red, area: [1000, 420, 1500, 800], move: [0, 12], dur: [12, 16], seed: 14, scale: [1.4, 1.8], opacity: 0.45 } },
      { kind: 'orbit', x: 800, y: 640, r: 230, dur: 80, opacity: 0.2 },
      { kind: 'wire', at: [[70, 860, 22], [1530, 330, 18]] },
    ],
  },
  // Workflow friction: a winding route that loops back, paper going forward and coming back.
  today: {
    mood: 'workflow friction',
    layers: [
      { kind: 'grid', dur: 0, opacity: 0.08, color: '#B8A58F' },
      { kind: 'paths', paths: [
        { d: 'M-40 470 C 200 380, 360 560, 560 470 S 880 380, 1060 480 S 1380 560, 1640 460', color: P.slate, speed: 9, opacity: 0.4 },
        { d: 'M1450 400 C 1250 300, 900 300, 700 360 S 380 420, 300 380', color: P.coral, speed: 7, opacity: 0.45 },
        { d: 'M-40 860 C 300 820, 700 880, 1000 840 S 1400 820, 1640 860', color: P.amber, speed: 12, opacity: 0.35 },
      ] },
      { kind: 'particles', spec: { n: 8, shape: 'doc', color: P.blue, area: [0, 380, 1400, 880], move: [140, 0], dur: [9, 14], seed: 21, scale: [1, 1.4] } },
      { kind: 'particles', spec: { n: 4, shape: 'doc', color: P.coral, area: [600, 360, 1560, 700], move: [-160, -10], dur: [8, 11], seed: 22, scale: [1.1, 1.4] } },
      { kind: 'particles', spec: { n: 4, shape: 'stamp', color: P.amber, area: [200, 760, 1500, 880], move: [0, -10], dur: [10, 14], seed: 23, scale: [1.4, 1.8], opacity: 0.5 } },
      { kind: 'pulse', x: 1450, y: 520, r: 300, color: P.amber, opacity: 0.14, dur: 7 },
      { kind: 'orbit', x: 1460, y: 360, r: 120, color: P.coral, dur: 50, reverse: true, opacity: 0.25 },
    ],
  },
  // Orchestrated intelligence: a coordinated network with a synchronised wave.
  bidtrust: {
    mood: 'orchestrated intelligence',
    layers: [
      { kind: 'grid', dur: 30, opacity: 0.08, color: P.blue },
      { kind: 'network', cols: 9, rows: 3, area: [380, 640, 1560, 890], color: P.blue, opacity: 0.32 },
      { kind: 'paths', paths: [
        { d: 'M-40 640 C 200 640, 360 620, 560 620 C 760 620, 860 440, 1100 420 S 1500 430, 1640 420', color: P.blue, speed: 3 },
        { d: 'M560 620 C 760 620, 860 620, 1100 620 S 1500 620, 1640 610', color: P.blue, speed: 3 },
        { d: 'M560 620 C 760 620, 860 800, 1100 820 S 1500 810, 1640 800', color: P.coral, speed: 3 },
      ] },
      { kind: 'particles', spec: { n: 8, shape: 'dot', color: P.blue, area: [300, 400, 1560, 880], move: [0, -60], dur: [5, 8], seed: 31 } },
      { kind: 'pulse', x: 420, y: 650, r: 260, color: P.coral, opacity: 0.12, dur: 3 },
      { kind: 'pulse', x: 1100, y: 620, r: 420, color: P.blue, opacity: 0.12, dur: 3, delay: 1 },
      { kind: 'orbit', x: 1100, y: 620, r: 300, color: P.blue, dur: 70, opacity: 0.18 },
    ],
  },
  // Architectural discovery: heavy overload, then searching, then precise focus.
  retrieval: {
    mood: 'architectural discovery',
    layers: [
      { kind: 'grid', dur: 0, opacity: 0.07 },
      { kind: 'particles', spec: { n: 18, shape: 'token', color: '#F3B1A6', area: [20, 420, 520, 880], move: [10, -14], dur: [1.6, 2.8], seed: 41, jitter: true, opacity: 0.8 } },
      { kind: 'particles', spec: { n: 6, shape: 'doc', color: P.red, area: [40, 440, 500, 860], move: [20, 30], dur: [6, 9], seed: 42, scale: [1.2, 1.6], opacity: 0.6 } },
      { kind: 'scan', area: [500, 430, 930, 860], color: P.violet, dur: 6 },
      { kind: 'particles', spec: { n: 8, shape: 'chunk', color: P.amber, area: [520, 450, 920, 840], move: [0, -26], dur: [6, 9], seed: 43, scale: [1, 1.3], opacity: 0.6 } },
      { kind: 'paths', paths: [
        { d: 'M1100 880 C 1200 760, 1340 700, 1480 640', color: P.coral, speed: 2.4, width: 1 },
        { d: 'M1640 880 C 1600 780, 1540 700, 1480 640', color: P.coral, speed: 2.8, width: 1 },
        { d: 'M1100 460 C 1260 520, 1380 580, 1480 640', color: P.coral, speed: 3.2, width: 1 },
      ] },
      { kind: 'orbit', x: 1480, y: 640, r: 90, color: P.coral, dur: 18, opacity: 0.4 },
      { kind: 'orbit', x: 1480, y: 640, r: 150, color: P.coral, dur: 40, reverse: true, opacity: 0.22 },
      { kind: 'pulse', x: 1360, y: 660, r: 360, color: P.coral, opacity: 0.12, dur: 5 },
      { kind: 'wire', at: [[540, 400, 16], [1080, 400, 16]] },
    ],
  },
  // Controlled authority: rule-engine traces that rise, a locked boundary, audit events.
  authority: {
    mood: 'controlled authority',
    layers: [
      { kind: 'grid', dur: 0, opacity: 0.07 },
      { kind: 'circuit', color: P.blue, traces: [
        'M60 880 H260 V780 H520 V700 H760',
        'M120 820 H340 V740 H600 V640 H900 V560',
        'M420 890 V830 H700 V760 H980 V660 H1120',
        'M760 870 H960 V790 H1160 V700',
      ] },
      { kind: 'locks', x: 1120, ys: [440, 570] },
      { kind: 'particles', spec: { n: 7, shape: 'dot', color: P.mint, area: [1300, 560, 1560, 880], move: [0, -120], dur: [6, 9], seed: 51 } },
      { kind: 'pulse', x: 360, y: 700, r: 340, color: P.coral, opacity: 0.1, dur: 6 },
      { kind: 'pulse', x: 820, y: 640, r: 340, color: P.blue, opacity: 0.1, dur: 6, delay: 2 },
      { kind: 'pulse', x: 1360, y: 560, r: 320, color: P.amber, opacity: 0.16, dur: 6, delay: 4 },
      { kind: 'orbit', x: 160, y: 470, r: 110, dur: 60, opacity: 0.2 },
      { kind: 'wire', at: [[1540, 860, 20]] },
    ],
  },
  // Unresolved question: even spotlights, paper converging, a quiet pulse at the call to action.
  live: {
    mood: 'unresolved question',
    calm: 'center',
    layers: [
      { kind: 'grid', dur: 40, opacity: 0.07 },
      { kind: 'spots', xs: [400, 800, 1200], y0: 240, y1: 760 },
      { kind: 'particles', spec: { n: 8, shape: 'doc', color: P.blue, area: [80, 470, 1520, 700], move: [0, 50], dur: [8, 12], seed: 61, scale: [1, 1.4], opacity: 0.5 } },
      { kind: 'pulse', x: 800, y: 840, r: 360, color: P.coral, opacity: 0.16, dur: 3.2 },
      { kind: 'orbit', x: 800, y: 820, r: 260, color: P.coral, dur: 50, opacity: 0.22 },
      { kind: 'wire', at: [[90, 380, 18], [1510, 380, 18]] },
    ],
  },
}

/** Full-slide ambient layer for a slide slug. */
export function Ambience({ slug }: { slug: string }) {
  const p = PRESETS[slug]
  const gridId = useAmbId('amb-grid')
  if (!p) return null
  return (
    <div className="m-ambience" aria-hidden data-mood={p.mood}>
      <div className="amb-stage">
        <svg className="amb-static" width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} aria-hidden>
          {p.layers.map((l, i) => <g key={i}><StaticLayer l={l} gridId={`${gridId}-s${i}`} /></g>)}
        </svg>
        {p.layers.map((l, i) => <LiveLayer key={i} l={l} gridId={`${gridId}-${i}`} />)}
      </div>
    </div>
  )
}
