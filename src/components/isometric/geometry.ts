/**
 * Shared isometric world.
 *
 * World axes: +x runs to the lower right, +y to the lower left, +z up.
 * One world unit is one screen pixel along an axis before projection (30° axes).
 * Light comes from the upper left: top faces are lightest, the front-left face
 * (plane y = const) is mid, the front-right face (plane x = const) is darkest.
 */

export const C30 = Math.cos(Math.PI / 6)
export const S30 = 0.5

export type Pt = [number, number]
export type W3 = [number, number, number?]

/** World → screen. */
export const P = (x: number, y: number, z = 0): Pt => [(x - y) * C30, (x + y) * S30 - z]
export const pts = (list: Pt[]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')
export const pathOf = (list: Pt[], close = true) => list.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(' ') + (close ? ' Z' : '')

/** Depth key for painter's sorting: larger is nearer the viewer. */
export const depth = (x: number, y: number, z = 0) => x + y + z * 0.01

/** SVG transforms that map a local 2D drawing onto a face plane at a world point. */
export const topPlane = (x: number, y: number, z = 0) => {
  const [a, b] = P(x, y, z)
  return `matrix(${C30} ${S30} ${-C30} ${S30} ${a} ${b})`
}
/** Front-left face (plane y = const). Local x runs along world +x, local y downwards. */
export const leftPlane = (x: number, y: number, z = 0) => {
  const [a, b] = P(x, y, z)
  return `matrix(${C30} ${S30} 0 1 ${a} ${b})`
}
/** Front-right face (plane x = const). Local x runs along world −y, local y downwards. */
export const rightPlane = (x: number, y: number, z = 0) => {
  const [a, b] = P(x, y, z)
  return `matrix(${C30} ${-S30} 0 1 ${a} ${b})`
}

/** Polygon with rounded corners (quadratic joins). */
export function roundedPath(points: Pt[], r: number, closed = true): string {
  const n = points.length
  if (r <= 0 || n < 3) return pathOf(points, closed)
  const seg = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const len = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])
  let d = ''
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n]
    const cur = points[i]
    const next = points[(i + 1) % n]
    const r1 = Math.min(r, len(prev, cur) / 2)
    const r2 = Math.min(r, len(cur, next) / 2)
    const a = seg(cur, prev, r1 / len(prev, cur))
    const b = seg(cur, next, r2 / len(cur, next))
    d += `${i ? 'L' : 'M'}${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${cur[0].toFixed(1)} ${cur[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)} `
  }
  return d + (closed ? 'Z' : '')
}

/** Screen path through world points. */
export const isoD = (points: W3[]) => pathOf(points.map(([x, y, z]) => P(x, y, z ?? 0)), false)

/** Rounded orthogonal path through world points (for ground-level conduits). */
export const isoRoundD = (points: W3[], r = 14) => {
  const s = points.map(([x, y, z]) => P(x, y, z ?? 0))
  if (s.length < 3) return pathOf(s, false)
  let d = `M${s[0][0].toFixed(1)} ${s[0][1].toFixed(1)} `
  for (let i = 1; i < s.length - 1; i++) {
    const [p, c, n] = [s[i - 1], s[i], s[i + 1]]
    const l1 = Math.hypot(c[0] - p[0], c[1] - p[1])
    const l2 = Math.hypot(n[0] - c[0], n[1] - c[1])
    const k1 = Math.min(r, l1 / 2) / l1
    const k2 = Math.min(r, l2 / 2) / l2
    d += `L${(c[0] - (c[0] - p[0]) * k1).toFixed(1)} ${(c[1] - (c[1] - p[1]) * k1).toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${(c[0] + (n[0] - c[0]) * k2).toFixed(1)} ${(c[1] + (n[1] - c[1]) * k2).toFixed(1)} `
  }
  const l = s[s.length - 1]
  return d + `L${l[0].toFixed(1)} ${l[1].toFixed(1)}`
}

/** Smooth screen-space S-curve between two screen points. */
export const curveD = (a: { x: number; y: number }, b: { x: number; y: number }, bend = 0.5) => {
  const mx = a.x + (b.x - a.x) * bend
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} C${mx.toFixed(1)} ${a.y.toFixed(1)}, ${mx.toFixed(1)} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

/* ── Colour ────────────────────────────────────────────────────────── */

export const palette = {
  white: '#FAF9F6',
  cream: '#F6F1E9',
  sand: '#F2E6DC',
  ink: '#202536',
  slate: '#667085',
  coral: '#F26B4E',
  blue: '#7698ED',
  violet: '#A99BE8',
  mint: '#7CC9AD',
  amber: '#F4CC79',
  red: '#D95757',
  neutral: '#D9D1C5',
  paper: '#FFFFFF',
  grid: '#9A9286',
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
  base: string
  top: string
  left: string
  right: string
  /** Detail colour drawn on faces (lines, vents). */
  deep: string
}

/** Face colours for a tone. Stronger than the previous system: outlines are always ink. */
export const tone = (name: ToneName | string): Tone => {
  const base = (palette as Record<string, string>)[name] ?? name
  if (name === 'paper') return { base: '#FFFFFF', top: '#FFFFFF', left: '#F1ECE4', right: '#E2DACE', deep: '#B9AE9F' }
  if (name === 'ink') return { base, top: '#3A4058', left: '#2A2F43', right: '#1B1F2D', deep: '#5A6180' }
  return {
    base,
    top: mix(base, '#FFFFFF', 0.42),
    left: mix(base, '#FFFFFF', 0.12),
    right: mix(base, '#202536', 0.12),
    deep: mix(base, '#202536', 0.35),
  }
}

export const INK = palette.ink
/** Outer silhouette stroke. */
export const SW_OUT = 2
/** Inner edge stroke. */
export const SW_IN = 1.25

/* ── Anchored links between objects ────────────────────────────────── */

/** World footprint of an object's base plate, its plate-top height and its render scale. */
export interface Foot { x0: number; y0: number; x1: number; y1: number; z?: number; s?: number }
export type PlateSide = 'ur' | 'lr' | 'll' | 'ul'

/** Screen point at the middle of one edge of an object's base plate (object drawn at screen point c). */
export function plateEdge(c: { x: number; y: number }, f: Foot, side: PlateSide) {
  const s = f.s ?? 1
  const xm = (f.x0 + f.x1) / 2
  const ym = (f.y0 + f.y1) / 2
  const [wx, wy] = side === 'ur' ? [xm, f.y0] : side === 'lr' ? [f.x1, ym] : side === 'll' ? [xm, f.y1] : [f.x0, ym]
  const [a, b] = P(wx, wy, f.z ?? 0)
  return { x: c.x + a * s, y: c.y + b * s }
}

/** Curve that leaves and enters along an isometric axis, so it reads as lying on the ground plane. */
export function isoLinkD(a: { x: number; y: number }, b: { x: number; y: number }) {
  const [dx, dy] = b.y > a.y ? [0.866, 0.5] : [0.866, -0.5]
  const k = Math.hypot(b.x - a.x, b.y - a.y) * 0.42
  const f = (v: number) => v.toFixed(1)
  return `M${f(a.x)} ${f(a.y)} C${f(a.x + dx * k)} ${f(a.y + dy * k)}, ${f(b.x - dx * k)} ${f(b.y - dy * k)}, ${f(b.x)} ${f(b.y)}`
}

/**
 * Link two objects edge to edge: leave the source from the plate side facing the target and arrive on
 * the target's facing side. Lines are drawn beneath objects, so arrowheads land on visible plate edges.
 */
export function linkObjects(ca: { x: number; y: number }, fa: Foot, cb: { x: number; y: number }, fb: Foot) {
  const down = cb.y > ca.y
  return isoLinkD(plateEdge(ca, fa, down ? 'lr' : 'ur'), plateEdge(cb, fb, down ? 'ul' : 'll'))
}
