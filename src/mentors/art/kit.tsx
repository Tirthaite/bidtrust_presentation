/**
 * Additional isometric objects for the mentor presentation. Built only from the
 * shared primitives and projection in components/isometric so stroke weights,
 * face shading and palette match the main presentation exactly.
 */
import type { ReactNode } from 'react'
import { INK, P, palette, mix, topPlane, leftPlane, rightPlane, Prism, RoundBlock, Plate, Shadow, Cyl, type GAttrs, type ToneName } from '../../components/isometric'

export const at = (x: number, y: number, z = 0) => {
  const [a, b] = P(x, y, z)
  return `translate(${a.toFixed(1)} ${b.toFixed(1)})`
}

/** Screen point of a world point relative to a scene centre. */
export const sp = (c: { x: number; y: number }, x: number, y: number, z = 0, s = 1) => {
  const [a, b] = P(x, y, z)
  return { x: c.x + a * s, y: c.y + b * s }
}

/** Screen path through world points, offset to a scene centre, with softly rounded corners. */
export const wd = (c: { x: number; y: number }, pts: [number, number, number?][], r = 16, s = 1) => {
  const p = pts.map(([x, y, z]) => sp(c, x * s, y * s, (z ?? 0) * s))
  const f = (v: number) => v.toFixed(1)
  if (p.length < 3) return `M${f(p[0].x)} ${f(p[0].y)} L${f(p[1].x)} ${f(p[1].y)}`
  let d = `M${f(p[0].x)} ${f(p[0].y)} `
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, n] = [p[i - 1], p[i], p[i + 1]]
    const l1 = Math.hypot(b.x - a.x, b.y - a.y) || 1, l2 = Math.hypot(n.x - b.x, n.y - b.y) || 1
    const k1 = Math.min(r, l1 / 2) / l1, k2 = Math.min(r, l2 / 2) / l2
    d += `L${f(b.x - (b.x - a.x) * k1)} ${f(b.y - (b.y - a.y) * k1)} Q${f(b.x)} ${f(b.y)} ${f(b.x + (n.x - b.x) * k2)} ${f(b.y + (n.y - b.y) * k2)} `
  }
  const l = p[p.length - 1]
  return d + `L${f(l.x)} ${f(l.y)}`
}

/**
 * Positions children at a world point (relative to centre c) and gives them an
 * inner group with no transform attribute, so timelines can tween it with
 * relative motion.
 */
export function At({ c, x = 0, y = 0, z = 0, s = 1, className, children, ...rest }: { c: { x: number; y: number }; x?: number; y?: number; z?: number; s?: number; className?: string; children: ReactNode } & GAttrs) {
  const p = sp(c, x, y, z)
  return (
    <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})${s !== 1 ? ` scale(${s})` : ''}`} {...rest}>
      <g className={className}>{children}</g>
    </g>
  )
}

/* ── Miniature people ──────────────────────────────────────────────── */

const SKIN = ['#F2C9A8', '#D9A47E', '#B9805A', '#E8B894']

/** Stylised miniature figure standing with its feet at (0, 0). About 40 px tall. */
export function Person({ shirt = palette.blue, pants = INK, skin = 0, hair = INK, pose = 'stand', facing = 'left', carry, ...rest }: { shirt?: string; pants?: string; skin?: number; hair?: string; pose?: 'stand' | 'seat' | 'walk' | 'point'; facing?: 'left' | 'right'; carry?: 'doc' | 'phone' | 'none' } & GAttrs) {
  const s = SKIN[skin % SKIN.length]
  const f = facing === 'left' ? 1 : -1
  const dark = mix(shirt, INK, 0.22)
  const body = (
    <g>
      {/* torso: lit half + shaded half for an isometric read */}
      <path d="M-6.5 -31 Q-6.5 -34 -3.5 -34 H3.5 Q6.5 -34 6.5 -31 V-16 H-6.5 Z" fill={shirt} />
      <path d="M0 -34 H3.5 Q6.5 -34 6.5 -31 V-16 H0 Z" fill={dark} />
      <path d="M-6.5 -31 Q-6.5 -34 -3.5 -34 H3.5 Q6.5 -34 6.5 -31 V-16 H-6.5 Z" fill="none" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
      {/* head */}
      <circle cx={0} cy={-39.5} r={5} fill={s} stroke={INK} strokeWidth={1.3} />
      <path d={`M-5 -40.5 A5 5 0 0 1 5 -40.5 Q${2 * f} -42 ${-5 * f} -38.5 Z`} fill={hair} />
    </g>
  )
  if (pose === 'seat') {
    return (
      <g {...rest}>
        <g transform="translate(0 12)">
          {body}
          <path d="M-6.5 -24 L-9 -15 M6.5 -24 L9 -15" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          <path d="M-6.5 -24 L-9 -15 M6.5 -24 L9 -15" stroke={shirt} strokeWidth={1.8} strokeLinecap="round" />
        </g>
      </g>
    )
  }
  const walk = pose === 'walk'
  return (
    <g {...rest}>
      <ellipse cx={1.5} cy={1} rx={9} ry={3.6} fill={INK} opacity={0.16} />
      {/* legs */}
      <path d={walk ? 'M-2.5 -16 L-5 0 M2.5 -16 L4.5 0' : 'M-2.6 -16 V0 M2.6 -16 V0'} stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
      <path d={walk ? 'M-2.5 -16 L-5 0 M2.5 -16 L4.5 0' : 'M-2.6 -16 V0 M2.6 -16 V0'} stroke={pants} strokeWidth={2.4} strokeLinecap="round" />
      {body}
      {/* arms */}
      {pose === 'point' ? (
        <path d={`M${-6 * f} -30 L${-15 * f} -38`} stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      ) : (
        <path d={`M${-6.5 * f} -30 L${-8.5 * f} -19`} stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      )}
      {pose === 'point' ? <path d={`M${-6 * f} -30 L${-15 * f} -38`} stroke={shirt} strokeWidth={1.8} strokeLinecap="round" /> : <path d={`M${-6.5 * f} -30 L${-8.5 * f} -19`} stroke={shirt} strokeWidth={1.8} strokeLinecap="round" />}
      <path d={`M${6.5 * f} -30 L${9 * f} -21`} stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M${6.5 * f} -30 L${9 * f} -21`} stroke={dark} strokeWidth={1.8} strokeLinecap="round" />
      {carry === 'doc' && (
        <g transform={`translate(${9 * f} -24)`}>
          <rect x={-5} y={-7} width={10} height={13} rx={1.5} fill="#fff" stroke={INK} strokeWidth={1.2} transform="skewY(-14)" />
          <path d="M-3 -3 H3 M-3 0 H2" stroke={palette.coral} strokeWidth={1.2} transform="skewY(-14)" />
        </g>
      )}
      {carry === 'phone' && <rect x={-12 * f - 3} y={-32} width={6} height={10} rx={1.5} fill={INK} stroke={INK} />}
    </g>
  )
}

/* ── Clock ─────────────────────────────────────────────────────────── */

/** Upright wall-style clock on a short post, with a moving hand. Feet at (0, 0). */
export function Clock({ r = 15, ring = palette.amber, post = 18, spin = true, ...rest }: { r?: number; ring?: string; post?: number; spin?: boolean } & GAttrs) {
  return (
    <g {...rest}>
      <ellipse cx={1} cy={1} rx={r * 0.7} ry={r * 0.32} fill={INK} opacity={0.15} />
      <rect x={-1.6} y={-post} width={3.2} height={post} fill={INK} />
      <g transform={`translate(0 ${-post - r})`}>
        <circle r={r + 3.5} fill={INK} transform="translate(1.8 1.8)" />
        <circle r={r + 3.5} fill={ring} stroke={INK} strokeWidth={1.8} />
        <circle r={r} fill="#fff" stroke={INK} strokeWidth={1.4} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          const k = i % 3 === 0 ? 0.68 : 0.8
          return <path key={i} d={`M${Math.sin(a) * r * k} ${-Math.cos(a) * r * k} L${Math.sin(a) * r * 0.9} ${-Math.cos(a) * r * 0.9}`} stroke={INK} strokeWidth={i % 3 === 0 ? 1.6 : 0.9} />
        })}
        <path d={`M0 0 L${r * 0.42} ${r * 0.22}`} stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <path className={spin ? 'm-spin ambient-css' : undefined} d={`M0 0 V${-r * 0.72}`} stroke={palette.red} strokeWidth={1.6} strokeLinecap="round" />
        <circle r={1.8} fill={INK} />
      </g>
    </g>
  )
}

/* ── Status lamp (animated by the section timelines) ───────────────── */

export function Lamp({ r = 7, fill = '#fff', className = '', ...rest }: { r?: number; fill?: string } & GAttrs) {
  return (
    <g {...rest}>
      <circle r={r} fill={INK} transform="translate(1.4 1.4)" />
      <circle r={r} fill={fill} stroke={INK} strokeWidth={1.6} className={className} />
    </g>
  )
}

/* ── Padlock ───────────────────────────────────────────────────────── */

export function Padlock({ s = 1, className = '', ...rest }: { s?: number } & GAttrs) {
  return (
    <g {...rest}>
      <g transform={`scale(${s})`}>
        <path className={`lock-shackle ${className}`} d="M-8 -6 V-13 A8 8 0 0 1 8 -13 V-6" fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
        <rect x={-11} y={-7} width={24} height={20} rx={4} fill={INK} transform="translate(1.6 1.6)" />
        <rect x={-12} y={-7} width={24} height={20} rx={4} fill={palette.amber} stroke={INK} strokeWidth={1.8} />
        <circle cy={2} r={2.6} fill={INK} />
        <rect x={-1} y={2} width={2} height={6} fill={INK} />
      </g>
    </g>
  )
}

/* ── Office building ───────────────────────────────────────────────── */

/** Block building with window grids on both visible faces. Centred footprint. */
export function Building({ w = 90, d = 70, h = 130, t = 'neutral', floors = 6, accent = palette.blue, roof = true, lit = [] as number[], ...rest }: { w?: number; d?: number; h?: number; t?: ToneName | string; floors?: number; accent?: string; roof?: boolean; lit?: number[] } & GAttrs) {
  const x = -w / 2, y = -d / 2
  const fh = (h - 16) / floors
  const win = (len: number, key: string, face: 'l' | 'r') => {
    const cols = Math.max(2, Math.floor(len / 16))
    const cw = (len - 12) / cols
    return Array.from({ length: floors }, (_, f) => Array.from({ length: cols }, (_, c) => {
      const on = lit.includes(f * 10 + c) && face === 'l'
      return <rect key={`${key}${f}-${c}`} x={6 + c * cw + 1.5} y={10 + f * fh} width={cw - 3} height={fh - 5} rx={1.2} fill={on ? palette.amber : face === 'l' ? mix(accent, '#fff', 0.55) : mix(accent, INK, 0.1)} stroke={INK} strokeWidth={0.9} />
    }))
  }
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={8} />
      <Prism x={x} y={y} w={w} d={d} h={h} t={t} />
      <g transform={leftPlane(x, y + d, h)}>{win(w, 'l', 'l')}</g>
      <g transform={rightPlane(x + w, y + d, h)}>{win(d, 'r', 'r')}</g>
      {roof && <Prism x={x + 10} y={y + 10} z={h} w={w * 0.4} d={d * 0.4} h={10} t="slate" sw={1.6} />}
      {roof && <Cyl cx={x + w - 18} cy={y + 16} z={h} r={8} h={8} t="neutral" sw={1.5} />}
    </g>
  )
}

/* ── Server rack ───────────────────────────────────────────────────── */

export function ServerRack({ w = 34, d = 34, h = 96, t = 'ink', ledColor = palette.mint, ...rest }: { w?: number; d?: number; h?: number; t?: ToneName | string; ledColor?: string } & GAttrs) {
  const x = -w / 2, y = -d / 2
  const units = Math.floor((h - 8) / 11)
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={5} />
      <RoundBlock x={x} y={y} w={w} d={d} h={h} r={5} t={t} />
      <g transform={leftPlane(x, y + d, h)}>
        {Array.from({ length: units }, (_, i) => (
          <g key={i}>
            <rect x={4} y={6 + i * 11} width={w - 8} height={8} rx={1.5} fill="#2E3449" stroke="#11141F" strokeWidth={0.6} />
            <circle cx={8} cy={10 + i * 11} r={1.6} fill={i % 3 === 1 ? palette.coral : ledColor} className={i % 2 ? 'led ambient-css' : undefined} style={{ animationDelay: `${i * 0.17}s` }} />
            <rect x={12} y={9 + i * 11} width={w - 22} height={2} rx={1} fill="#5A6180" />
          </g>
        ))}
      </g>
      <g transform={rightPlane(x + w, y + d, h)}>
        {Array.from({ length: units }, (_, i) => <path key={i} d={`M4 ${9 + i * 11} H${d - 4}`} stroke="#5A6180" strokeWidth={1} />)}
      </g>
    </g>
  )
}

/* ── Laptop ────────────────────────────────────────────────────────── */

export function Laptop({ screen, ...rest }: { screen?: ReactNode } & GAttrs) {
  return (
    <g {...rest}>
      <Shadow x={-26} y={-18} w={52} d={36} spread={4} />
      <Prism x={-26} y={-18} w={52} d={36} h={4} t="neutral" sw={1.6} />
      <g transform={topPlane(-22, -6, 4)}>
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={2 + (i % 6) * 7} y={2 + Math.floor(i / 6) * 6} width={5} height={4} rx={1} fill="#B9AE9F" />)}
      </g>
      <Prism x={-26} y={-20} z={4} w={52} d={3} h={34} t="ink" sw={1.6} />
      <g transform={leftPlane(-23, -17, 35)}>
        <rect x={0} y={0} width={46} height={27} rx={2} fill="#232A44" />
        {screen}
      </g>
    </g>
  )
}

/* ── Antenna ───────────────────────────────────────────────────────── */

export function Antenna({ h = 110, ...rest }: { h?: number } & GAttrs) {
  return (
    <g {...rest}>
      <Shadow x={-14} y={-14} w={28} d={28} spread={4} round />
      <Cyl r={14} h={8} t="neutral" />
      <path d={`M-9 -8 L0 ${-h} L9 -8 M-6 -40 H6 M-4 -70 H4`} stroke={INK} strokeWidth={2.2} fill="none" strokeLinejoin="round" />
      <circle cy={-h} r={5} fill={palette.coral} stroke={INK} strokeWidth={1.6} className="beacon ambient-css" />
      <path className="m-wave ambient-css" d={`M14 ${-h - 10} A16 16 0 0 1 14 ${-h + 10} M-14 ${-h - 10} A16 16 0 0 0 -14 ${-h + 10}`} fill="none" stroke={palette.blue} strokeWidth={2} strokeLinecap="round" />
      <path className="m-wave m-wave-2 ambient-css" d={`M24 ${-h - 18} A28 28 0 0 1 24 ${-h + 18} M-24 ${-h - 18} A28 28 0 0 0 -24 ${-h + 18}`} fill="none" stroke={palette.blue} strokeWidth={2} strokeLinecap="round" />
    </g>
  )
}

/* ── Upright smartphone showing a confirmed payment ────────────────── */

export function PayPhone({ ...rest }: GAttrs) {
  return (
    <g {...rest}>
      <Shadow x={-32} y={-14} w={64} d={28} spread={4} round />
      <Plate x={-32} y={-14} w={64} d={28} h={6} r={10} t="neutral" />
      <RoundBlock x={-24} y={-3} z={6} w={48} d={7} h={92} r={6} t="ink" />
      <g transform={leftPlane(-21, 4, 94)}>
        <rect x={0} y={0} width={42} height={84} rx={4} fill="#F4EFE6" />
        <rect x={0} y={0} width={42} height={14} rx={4} fill={palette.blue} />
        <circle className="pay-ok" cx={21} cy={38} r={11} fill={palette.mint} stroke={INK} strokeWidth={1.4} />
        <path className="pay-ok" d="M15.5 38 L19.5 42 L27 33.5" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={9} y={56} width={24} height={4} rx={2} fill={INK} opacity={0.55} />
        <rect x={13} y={64} width={16} height={3} rx={1.5} fill={INK} opacity={0.3} />
      </g>
    </g>
  )
}

/* ── AI processor block ────────────────────────────────────────────── */

export function AiCore({ ...rest }: GAttrs) {
  const nodes: [number, number][] = [[10, 10], [30, 6], [48, 16], [20, 30], [42, 36], [12, 48], [34, 52], [52, 46]]
  return (
    <g {...rest}>
      <Shadow x={-46} y={-46} w={92} d={92} spread={8} round />
      <Plate x={-46} y={-46} w={92} d={92} h={8} r={14} t="neutral" />
      <RoundBlock x={-34} y={-34} z={8} w={68} d={68} h={34} r={12} t="violet" />
      <g transform={leftPlane(-34, 34, 42)}>
        {[0, 1, 2, 3].map((i) => <rect key={i} className="channel-run ambient-css" style={{ animationDelay: `${i * 0.2}s` }} x={8 + i * 14} y={8} width={9} height={4} rx={2} fill={i % 2 ? palette.mint : '#fff'} stroke={INK} strokeWidth={0.8} />)}
      </g>
      <RoundBlock x={-26} y={-26} z={42} w={52} d={52} h={10} r={10} t="ink" />
      <g transform={topPlane(-26, -26, 52)}>
        <path d="M10 10 L30 6 L48 16 L42 36 L20 30 Z M20 30 L12 48 L34 52 L52 46 L42 36 M30 6 L20 30 M34 52 L42 36" fill="none" stroke="#8D94AE" strokeWidth={1} />
        {nodes.map(([x, y], i) => <circle key={i} className="glyph-node ambient-css" style={{ animationDelay: `${i * 0.12}s` }} cx={x * 0.9 + 2} cy={y * 0.9 + 2} r={3} fill={i % 3 === 0 ? palette.coral : palette.violet} />)}
      </g>
    </g>
  )
}

/* ── Factory ───────────────────────────────────────────────────────── */

/** Supplier factory: hall with saw-tooth roof, chimney, loading dock and office annex. */
export function Factory({ accent = palette.blue, ...rest }: { accent?: string } & GAttrs) {
  const W = 150, D = 96, H = 46, teeth = 4, tw = W / teeth, rise = 26
  const x0 = -W / 2 - 10, y0 = -D / 2
  const glass = mix(accent, '#fff', 0.45)
  const wall = tone2('#EADFD1')
  return (
    <g {...rest}>
      <Shadow x={-110} y={-80} w={220} d={170} spread={10} opacity={0.16} round />
      <Plate x={-110} y={-80} w={220} d={170} h={8} r={20} t="neutral" />
      {/* yard markings */}
      <g transform={topPlane(-110, -80, 8)}>
        <rect x={160} y={110} width={46} height={46} rx={6} fill="none" stroke={INK} strokeOpacity={0.3} strokeDasharray="5 5" />
        {[0, 1, 2].map((i) => <rect key={i} x={20 + i * 30} y={150} width={18} height={4} rx={2} fill="#fff" opacity={0.8} />)}
      </g>
      {/* chimney behind the hall */}
      <Cyl cx={x0 + 22} cy={y0 + 14} z={8} r={10} h={112} t="slate" rings={2} />
      {(() => { const [cx, cy] = P(x0 + 22, y0 + 14, 120); return <g transform={`translate(${cx} ${cy})`}>{[0, 1, 2].map((i) => <circle key={i} className="m-smoke ambient-css" style={{ animationDelay: `${i * 1.1}s` }} r={7 + i * 2} cx={0} cy={-8} fill="#fff" stroke={INK} strokeWidth={1.2} opacity={0} />)}</g> })()}
      {/* hall */}
      <Prism x={x0} y={y0} z={8} w={W} d={D} h={H} topFill={wall.top} leftFill={wall.left} rightFill={wall.right} />
      {/* saw-tooth roof, back to front */}
      {Array.from({ length: teeth }, (_, i) => {
        const xa = x0 + i * tw, xb = xa + tw, z = 8 + H
        const slope = [P(xa, y0, z), P(xb, y0, z + rise), P(xb, y0 + D, z + rise), P(xa, y0 + D, z)]
        const face = [P(xb, y0, z), P(xb, y0 + D, z), P(xb, y0 + D, z + rise), P(xb, y0, z + rise)]
        const side = [P(xa, y0 + D, z), P(xb, y0 + D, z), P(xb, y0 + D, z + rise)]
        const d = (pts: [number, number][]) => 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L') + ' Z'
        return (
          <g key={i}>
            <path d={d(slope)} fill={wall.top} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
            <path d={d(side)} fill={wall.left} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
            {i < teeth - 1 && <path d={d(face)} fill={glass} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />}
          </g>
        )
      })}
      {/* front (left) face: dock doors */}
      <g transform={leftPlane(x0, y0 + D, 8 + H)}>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={16 + i * 46} y={12} width={32} height={34} rx={2} fill="#D4C7B6" stroke={INK} strokeWidth={1.3} />
            {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${16 + i * 46} ${18 + k * 6} H${48 + i * 46}`} stroke={INK} strokeWidth={0.8} opacity={0.5} />)}
          </g>
        ))}
        <rect x={112} y={8} width={30} height={12} rx={2} fill={glass} stroke={INK} strokeWidth={1.1} />
      </g>
      {/* right face windows */}
      <g transform={rightPlane(x0 + W, y0 + D, 8 + H)}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={8 + i * 21} y={10} width={15} height={12} rx={1.5} fill={glass} stroke={INK} strokeWidth={1.1} />)}
      </g>
      {/* office annex */}
      <Prism x={x0 + W} y={y0 + 30} z={8} w={34} d={52} h={34} t="paper" />
      <g transform={rightPlane(x0 + W + 34, y0 + 82, 42)}>
        {[0, 1].map((i) => <rect key={i} x={6 + i * 22} y={7} width={16} height={10} rx={1.5} fill={glass} stroke={INK} strokeWidth={1} />)}
        <rect x={18} y={20} width={14} height={14} rx={1} fill={INK} opacity={0.75} />
      </g>
      {/* crates in the yard */}
      <Prism x={52} y={46} z={8} w={18} d={18} h={16} t="amber" sw={1.6} />
      <Prism x={52} y={66} z={8} w={18} d={18} h={16} t="amber" sw={1.6} />
      <Prism x={54} y={56} z={24} w={16} d={16} h={14} t="amber" sw={1.6} />
    </g>
  )
}

function tone2(base: string) {
  return { top: mix(base, '#fff', 0.45), left: mix(base, '#fff', 0.1), right: mix(base, INK, 0.14) }
}

/* ── Delivery truck (drives along world +x) ────────────────────────── */

export function Truck({ cargo = palette.blue, dir = 'x', ...rest }: { cargo?: string; dir?: 'x' | 'y' } & GAttrs) {
  const body = (
    <g>
      <Shadow x={-36} y={-14} w={78} d={28} spread={4} />
      <Prism x={-36} y={-14} z={8} w={52} d={28} h={30} t={cargo} />
      <g transform={leftPlane(-36, 14, 38)}><rect x={8} y={7} width={36} height={14} rx={2} fill="#fff" opacity={0.85} stroke={INK} strokeWidth={1} /><path d="M14 14 H38" stroke={INK} strokeWidth={1.2} opacity={0.5} /></g>
      <Prism x={18} y={-13} z={8} w={22} d={26} h={22} t="paper" />
      <g transform={leftPlane(18, 13, 30)}><rect x={8} y={3} width={11} height={9} rx={1.5} fill={mix(palette.blue, '#fff', 0.35)} stroke={INK} strokeWidth={1} /></g>
      {[[-26, 14], [26, 14]].map(([wx, wy], i) => { const [a, b] = P(wx, wy, 6); return <ellipse key={i} cx={a} cy={b} rx={6} ry={7} fill={INK} /> })}
    </g>
  )
  return <g {...rest}>{dir === 'x' ? body : <g transform="scale(-1 1)">{body}</g>}</g>
}

/* ── Tree ──────────────────────────────────────────────────────────── */

export function Tree({ s = 1, ...rest }: { s?: number } & GAttrs) {
  return (
    <g {...rest}>
      <g transform={`scale(${s})`}>
        <Shadow x={-10} y={-10} w={20} d={20} spread={3} round />
        <Prism x={-3} y={-3} w={6} d={6} h={14} t="#9A7B5B" sw={1.3} />
        <RoundBlock x={-12} y={-12} z={14} w={24} d={24} h={22} r={8} t="mint" sw={1.6} />
        <RoundBlock x={-8} y={-8} z={36} w={16} d={16} h={12} r={6} t="mint" sw={1.5} />
      </g>
    </g>
  )
}

/* ── Room: cubicle floor with two back walls ───────────────────────── */

export function Room({ w = 150, d = 150, wall = 46, t = 'cream', wallTone = '#EFE6DA', children, ...rest }: { w?: number; d?: number; wall?: number; t?: ToneName | string; wallTone?: string; children?: ReactNode } & GAttrs) {
  const x = -w / 2, y = -d / 2
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={8} round />
      <Plate x={x} y={y} w={w} d={d} h={8} r={16} t={t} />
      <Prism x={x + 4} y={y + 4} z={8} w={w - 8} d={7} h={wall} t={wallTone} sw={1.6} />
      <Prism x={x + 4} y={y + 11} z={8} w={7} d={d - 15} h={wall} t={wallTone} sw={1.6} />
      <g transform={leftPlane(x + 11, y + 11, 8 + wall)}>
        <rect x={w * 0.45} y={8} width={30} height={20} rx={2} fill="#fff" stroke={INK} strokeWidth={1} />
        <path d={`M${w * 0.45 + 4} 14 H${w * 0.45 + 24} M${w * 0.45 + 4} 19 H${w * 0.45 + 18}`} stroke={INK} strokeWidth={1} opacity={0.4} />
      </g>
      {children}
    </g>
  )
}

/* ── Speech / status bubble (tip at 0, 0) ──────────────────────────── */

export function Bubble({ text, fill = '#fff', size = 11, ...rest }: { text: string; fill?: string; size?: number } & GAttrs) {
  const w = text.length * size * 0.64 + 16
  const h = size + 12
  const a = -w / 2, b = w / 2, tp = -h - 8, m = -8
  const d = `M${a + 7} ${tp} H${b - 7} Q${b} ${tp} ${b} ${tp + 7} V${m - 7} Q${b} ${m} ${b - 7} ${m} H6 L0 0 L-6 ${m} H${a + 7} Q${a} ${m} ${a} ${m - 7} V${tp + 7} Q${a} ${tp} ${a + 7} ${tp} Z`
  return (
    <g {...rest} pointerEvents="none">
      <path d={d} fill={INK} transform="translate(1.6 1.6)" />
      <path d={d} fill={fill} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <text x={3} y={-8 - h / 2 + size * 0.36} textAnchor="middle" className="iso-mono" fontSize={size} fontWeight={700} fill={INK}>{text}</text>
    </g>
  )
}

/* ── Large language model block ────────────────────────────────────── */

export function LlmBox({ s = 84, h = 72, ...rest }: { s?: number; h?: number } & GAttrs) {
  const x = -s / 2
  return (
    <g {...rest}>
      <Shadow x={x - 10} y={x - 10} w={s + 20} d={s + 20} spread={8} round />
      <Plate x={x - 10} y={x - 10} w={s + 20} d={s + 20} h={8} r={16} t="neutral" />
      <RoundBlock x={x} y={x} z={8} w={s} d={s} h={h} r={14} t="ink" />
      <g transform={leftPlane(x, -x, 8 + h)}>
        <rect x={8} y={8} width={s - 16} height={h * 0.42} rx={4} fill="#232A44" stroke="#11141F" />
        {[0, 1, 2].map((i) => <rect key={i} className="channel-run ambient-css" style={{ animationDelay: `${i * 0.3}s` }} x={14} y={13 + i * 7} width={(s - 30) * [1, 0.7, 0.85][i]} height={3} rx={1.5} fill={i === 1 ? palette.coral : '#8D94AE'} />)}
        <text x={s / 2} y={h - 12} textAnchor="middle" className="iso-mono" fontSize={12} fontWeight={700} fill="#fff" letterSpacing="0.14em">LLM</text>
      </g>
      <g transform={rightPlane(-x, -x, 8 + h)}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={10 + i * 13} y={12} width={8} height={h - 24} rx={2} fill="#2E3449" />)}
      </g>
      <RoundBlock x={x + 14} y={x + 14} z={8 + h} w={s - 28} d={s - 28} h={8} r={10} t="violet" />
    </g>
  )
}

/* ── Upright gauge (fill animated by the slide) ────────────────────── */

export function Gauge({ h = 120, fill = 1.15, limit = 0.72, ...rest }: { h?: number; fill?: number; limit?: number } & GAttrs) {
  const w = 18
  const fh = Math.min(fill, 1) * h
  return (
    <g {...rest}>
      <Shadow x={-14} y={-14} w={28} d={28} spread={3} />
      <Prism x={-14} y={-14} w={28} d={28} h={6} t="slate" sw={1.5} />
      <g transform={leftPlane(-w / 2, w / 2, 6 + h)}>
        <rect x={0} y={0} width={w} height={h} rx={3} fill="#fff" stroke={INK} strokeWidth={1.6} />
        <rect className="gauge-fill" x={2} y={h - fh} width={w - 4} height={fh - 2} rx={2} fill={palette.red} />
        <rect className="gauge-ok" x={2} y={h * (1 - limit)} width={w - 4} height={h * limit - 2} rx={2} fill={palette.amber} />
        <path d={`M-8 ${h * (1 - limit)} H${w + 8}`} stroke={palette.red} strokeWidth={2} strokeDasharray="3 3" />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${w - 5} ${8 + i * (h - 16) / 5} H${w - 1}`} stroke={INK} strokeWidth={1} opacity={0.5} />)}
      </g>
      {fill > 1 && (
        <g className="gauge-spill">
          {(() => { const [a, b] = P(0, 0, 6 + h); return <path d={`M${a - 8} ${b + 2} Q${a - 4} ${b - 14} ${a + 6} ${b - 6} Q${a + 16} ${b + 4} ${a + 14} ${b + 18}`} fill={palette.red} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /> })()}
        </g>
      )}
    </g>
  )
}

/* ── Pipeline module with a drawn glyph on the top face ────────────── */

export type Glyph = 'vec' | 'key' | 'merge' | 'rank' | 'ocr' | 'check' | 'braces' | 'wave' | 'chat' | 'shield' | 'calc' | 'cite' | 'podium' | 'split' | 'reuse' | 'cloud'

function GlyphArt({ g, s }: { g: Glyph; s: number }) {
  const k = s / 56
  const sc = (n: number) => n * k
  const ink = INK
  switch (g) {
    case 'vec': return <g>{[[12, 14], [30, 10], [44, 24], [22, 34], [40, 44], [12, 44]].map(([x, y], i) => <circle key={i} cx={sc(x)} cy={sc(y)} r={sc(3.6)} fill={i === 2 ? palette.coral : ink} />)}<path d={`M${sc(12)} ${sc(14)} L${sc(30)} ${sc(10)} L${sc(44)} ${sc(24)} L${sc(40)} ${sc(44)} L${sc(22)} ${sc(34)} Z M${sc(22)} ${sc(34)} L${sc(12)} ${sc(44)}`} fill="none" stroke={ink} strokeWidth={sc(1.4)} /></g>
    case 'key': return <g>{[10, 20, 30, 40].map((y, i) => <rect key={y} x={sc(8)} y={sc(y)} width={sc(i === 1 ? 14 : 38)} height={sc(4)} rx={sc(2)} fill={ink} opacity={0.55} />)}<rect x={sc(24)} y={sc(18)} width={sc(22)} height={sc(8)} rx={sc(2)} fill={palette.amber} stroke={ink} strokeWidth={sc(1.2)} /></g>
    case 'merge': return <g fill="none" stroke={ink} strokeWidth={sc(3.4)} strokeLinecap="round" strokeLinejoin="round"><path d={`M${sc(8)} ${sc(12)} Q${sc(24)} ${sc(12)} ${sc(30)} ${sc(28)} M${sc(8)} ${sc(44)} Q${sc(24)} ${sc(44)} ${sc(30)} ${sc(28)} M${sc(30)} ${sc(28)} H${sc(48)} M${sc(42)} ${sc(22)} L${sc(48)} ${sc(28)} L${sc(42)} ${sc(34)}`} /></g>
    case 'rank': return <g>{[0, 1, 2, 3].map((i) => <rect key={i} x={sc(8)} y={sc(8 + i * 11)} width={sc(40 - i * 8)} height={sc(7)} rx={sc(2)} fill={i === 0 ? palette.coral : ink} opacity={i === 0 ? 1 : 0.5} />)}</g>
    case 'ocr': return <g>{[10, 20, 30, 40].map((y, i) => <rect key={y} x={sc(8)} y={sc(y)} width={sc(i % 2 ? 28 : 38)} height={sc(4)} rx={sc(2)} fill={ink} opacity={0.5} />)}<rect x={sc(4)} y={sc(24)} width={sc(48)} height={sc(3)} rx={sc(1.5)} fill={palette.coral} /><path d={`M${sc(4)} ${sc(12)} V${sc(4)} H${sc(12)} M${sc(44)} ${sc(4)} H${sc(52)} V${sc(12)} M${sc(52)} ${sc(44)} V${sc(52)} H${sc(44)} M${sc(12)} ${sc(52)} H${sc(4)} V${sc(44)}`} fill="none" stroke={ink} strokeWidth={sc(2.4)} /></g>
    case 'check': return <g><circle cx={sc(28)} cy={sc(28)} r={sc(18)} fill={palette.mint} stroke={ink} strokeWidth={sc(2)} /><path d={`M${sc(19)} ${sc(28)} L${sc(25)} ${sc(34)} L${sc(37)} ${sc(21)}`} fill="none" stroke={ink} strokeWidth={sc(3.4)} strokeLinecap="round" strokeLinejoin="round" /></g>
    case 'braces': return <g fill="none" stroke={ink} strokeWidth={sc(3)} strokeLinecap="round"><path d={`M${sc(20)} ${sc(8)} Q${sc(12)} ${sc(8)} ${sc(12)} ${sc(16)} V${sc(22)} Q${sc(12)} ${sc(28)} ${sc(6)} ${sc(28)} Q${sc(12)} ${sc(28)} ${sc(12)} ${sc(34)} V${sc(40)} Q${sc(12)} ${sc(48)} ${sc(20)} ${sc(48)} M${sc(36)} ${sc(8)} Q${sc(44)} ${sc(8)} ${sc(44)} ${sc(16)} V${sc(22)} Q${sc(44)} ${sc(28)} ${sc(50)} ${sc(28)} Q${sc(44)} ${sc(28)} ${sc(44)} ${sc(34)} V${sc(40)} Q${sc(44)} ${sc(48)} ${sc(36)} ${sc(48)}`} /><circle cx={sc(28)} cy={sc(28)} r={sc(3.5)} fill={palette.coral} stroke="none" /></g>
    case 'wave': return <g>{[10, 18, 30, 22, 36, 26, 14, 20].map((hh, i) => <rect key={i} x={sc(6 + i * 6)} y={sc(28 - hh / 2)} width={sc(3.4)} height={sc(hh)} rx={sc(1.7)} fill={ink} />)}</g>
    case 'chat': return <g><rect x={sc(6)} y={sc(8)} width={sc(30)} height={sc(16)} rx={sc(5)} fill="#fff" stroke={ink} strokeWidth={sc(1.8)} /><rect x={sc(20)} y={sc(30)} width={sc(30)} height={sc(16)} rx={sc(5)} fill={palette.amber} stroke={ink} strokeWidth={sc(1.8)} /><path d={`M${sc(12)} ${sc(16)} H${sc(30)} M${sc(26)} ${sc(38)} H${sc(44)}`} stroke={ink} strokeWidth={sc(2)} /></g>
    case 'shield': return <g transform={`translate(${sc(28)} ${sc(28)})`}><path d={`M0 ${sc(-20)} L${sc(17)} ${sc(-12)} V${sc(2)} Q${sc(17)} ${sc(15)} 0 ${sc(21)} Q${sc(-17)} ${sc(15)} ${sc(-17)} ${sc(2)} V${sc(-12)} Z`} fill={palette.mint} stroke={ink} strokeWidth={sc(2)} /><path d={`M${sc(-7)} 0 L${sc(-2)} ${sc(5)} L${sc(8)} ${sc(-6)}`} fill="none" stroke={ink} strokeWidth={sc(2.8)} strokeLinecap="round" /></g>
    case 'calc': return <g><rect x={sc(8)} y={sc(6)} width={sc(40)} height={sc(12)} rx={sc(2)} fill={palette.mint} stroke={ink} strokeWidth={sc(1.4)} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={sc(8 + (i % 3) * 14)} y={sc(22 + Math.floor(i / 3) * 10)} width={sc(11)} height={sc(7)} rx={sc(1.5)} fill={i === 8 ? palette.coral : ink} opacity={i === 8 ? 1 : 0.55} />)}</g>
    case 'cite': return <g><rect x={sc(8)} y={sc(6)} width={sc(30)} height={sc(40)} rx={sc(3)} fill="#fff" stroke={ink} strokeWidth={sc(1.8)} />{[14, 21, 28].map((y) => <rect key={y} x={sc(13)} y={sc(y)} width={sc(20)} height={sc(3)} rx={sc(1.5)} fill={ink} opacity={0.5} />)}<rect x={sc(12)} y={sc(34)} width={sc(22)} height={sc(5)} rx={sc(1.5)} fill={palette.amber} /><circle cx={sc(42)} cy={sc(40)} r={sc(9)} fill={palette.mint} stroke={ink} strokeWidth={sc(1.6)} /><path d={`M${sc(37.5)} ${sc(40)} L${sc(41)} ${sc(43.5)} L${sc(46.5)} ${sc(36.5)}`} fill="none" stroke={ink} strokeWidth={sc(2.2)} strokeLinecap="round" /></g>
    case 'podium': return <g>{[[20, 10, 16, palette.mint], [6, 22, 14, '#fff'], [36, 28, 14, '#fff']].map(([x, y, w, c], i) => <rect key={i} x={sc(x as number)} y={sc(y as number)} width={sc(w as number)} height={sc(46 - (y as number))} rx={sc(2)} fill={c as string} stroke={ink} strokeWidth={sc(1.6)} />)}</g>
    case 'split': return <g fill="none" stroke={ink} strokeWidth={sc(3)} strokeLinecap="round"><path d={`M${sc(6)} ${sc(28)} H${sc(20)} M${sc(20)} ${sc(28)} L${sc(46)} ${sc(10)} M${sc(20)} ${sc(28)} H${sc(48)} M${sc(20)} ${sc(28)} L${sc(46)} ${sc(46)}`} /></g>
    case 'reuse': return <g fill="none" stroke={palette.violet} strokeWidth={sc(4)} strokeLinecap="round"><path d={`M${sc(44)} ${sc(22)} A${sc(16)} ${sc(16)} 0 1 0 ${sc(44)} ${sc(36)}`} /><path d={`M${sc(44)} ${sc(10)} V${sc(22)} H${sc(32)}`} stroke={ink} strokeWidth={sc(3)} /></g>
    case 'cloud': return <g><path d={`M${sc(14)} ${sc(40)} Q${sc(4)} ${sc(40)} ${sc(6)} ${sc(30)} Q${sc(8)} ${sc(22)} ${sc(16)} ${sc(23)} Q${sc(18)} ${sc(10)} ${sc(31)} ${sc(12)} Q${sc(42)} ${sc(13)} ${sc(42)} ${sc(24)} Q${sc(52)} ${sc(25)} ${sc(50)} ${sc(34)} Q${sc(48)} ${sc(40)} ${sc(40)} ${sc(40)} Z`} fill="#fff" stroke={ink} strokeWidth={sc(2)} /></g>
  }
}

export function Module({ s = 56, h = 30, t = 'coral', glyph, base = true, ...rest }: { s?: number; h?: number; t?: ToneName | string; glyph?: Glyph; base?: boolean } & GAttrs) {
  const x = -s / 2
  return (
    <g {...rest}>
      <Shadow x={x} y={x} w={s} d={s} spread={5} round />
      {base && <Prism x={x - 4} y={x - 4} w={s + 8} d={s + 8} h={4} t="slate" sw={1.4} />}
      <RoundBlock x={x} y={x} z={base ? 4 : 0} w={s} d={s} h={h} r={11} t={t} />
      <g transform={leftPlane(x, -x, (base ? 4 : 0) + h)}>
        {[0, 1, 2].map((i) => <circle key={i} cx={10 + i * 7} cy={h - 9} r={2} fill={INK} opacity={i ? 0.3 : 0.75} />)}
      </g>
      {glyph && <g transform={topPlane(x + 4, x + 4, (base ? 4 : 0) + h)}><GlyphArt g={glyph} s={s - 8} /></g>}
    </g>
  )
}

/* ── Evidence verification gate (traffic passes along world +x) ────── */

export function VerifyGate({ ...rest }: GAttrs) {
  return (
    <g {...rest}>
      <Shadow x={-22} y={-50} w={44} d={100} spread={5} round />
      <Plate x={-22} y={-50} w={44} d={100} h={5} r={10} t="neutral" />
      <RoundBlock x={-10} y={-48} z={5} w={20} d={16} h={74} r={5} t="mint" />
      {/* scan plane */}
      <g transform={rightPlane(0, 32, 70)} className="gate-beam">
        <rect x={0} y={4} width={64} height={60} fill={palette.mint} opacity={0.28} />
        <rect className="m-glow ambient-css" x={0} y={30} width={64} height={3} fill={palette.mint} />
      </g>
      <RoundBlock x={-10} y={32} z={5} w={20} d={16} h={74} r={5} t="mint" />
      <Prism x={-12} y={-50} z={79} w={24} d={100} h={12} t="ink" sw={1.8} />
      <g transform={leftPlane(-12, 50, 91)}><circle cx={12} cy={6} r={3} fill={palette.mint} className="led ambient-css" /></g>
    </g>
  )
}

/* ── Clause card standing upright ──────────────────────────────────── */

export function ClauseCard({ ...rest }: GAttrs) {
  return (
    <g {...rest}>
      <ellipse cx={4} cy={6} rx={40} ry={10} fill={INK} opacity={0.12} />
      <g transform={leftPlane(-34, 0, 96)}>
        <rect x={3} y={3} width={68} height={88} rx={5} fill={INK} />
        <rect x={0} y={0} width={68} height={88} rx={5} fill="#fff" stroke={INK} strokeWidth={1.8} />
        {[10, 18, 26].map((y) => <rect key={y} x={8} y={y} width={y === 26 ? 34 : 52} height={3.4} rx={1.7} fill={INK} opacity={0.35} />)}
        <rect x={1} y={33} width={66} height={26} rx={5} fill={palette.coral} opacity={0.25} className="m-glow ambient-css" />
        <rect className="clause-hl" x={4} y={36} width={60} height={20} rx={3} fill={palette.coral} opacity={0.9} />
        <rect x={9} y={41} width={48} height={3.4} rx={1.7} fill="#fff" />
        <rect x={9} y={48} width={34} height={3.4} rx={1.7} fill="#fff" />
        {[62, 70, 78].map((y) => <rect key={y} x={8} y={y} width={y === 78 ? 28 : 52} height={3.4} rx={1.7} fill={INK} opacity={0.35} />)}
      </g>
    </g>
  )
}

/* ── Chunk tile ────────────────────────────────────────────────────── */

export function Chunk({ t = 'paper', w = 24, d = 18, h = 6, ...rest }: { t?: ToneName | string; w?: number; d?: number; h?: number } & GAttrs) {
  return (
    <g {...rest}>
      <Prism x={-w / 2} y={-d / 2} w={w} d={d} h={h} t={t} sw={1.4} />
      <g transform={topPlane(-w / 2, -d / 2, h)}>
        <rect x={3} y={4} width={w - 8} height={2} rx={1} fill={INK} opacity={0.35} />
        <rect x={3} y={9} width={w - 12} height={2} rx={1} fill={INK} opacity={0.35} />
      </g>
    </g>
  )
}

/* ── Simulated purchase order (no supplier shown) ──────────────────── */

export function SimPO({ w = 58, d = 80, ...rest }: { w?: number; d?: number } & GAttrs) {
  const x = -w / 2, y = -d / 2
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={4} />
      <Prism x={x} y={y} w={w} d={d} h={3} t="paper" sw={1.6} />
      <Prism x={x + 2} y={y - 2} z={3} w={w} d={d} h={3} t="paper" sw={1.8} />
      <g transform={topPlane(x + 2, y - 2, 6)}>
        <rect x={5} y={5} width={22} height={11} rx={3} fill={palette.mint} stroke={INK} strokeWidth={1.1} />
        <text x={16} y={13.6} textAnchor="middle" className="iso-mono" fontSize={7.5} fontWeight={700} fill={INK}>PO</text>
        {[24, 32, 40, 48].map((yy) => <rect key={yy} x={6} y={yy} width={yy === 48 ? 24 : w - 14} height={3} rx={1.5} fill={INK} opacity={0.4} />)}
        <g transform={`translate(${w * 0.5} ${d - 18}) rotate(-12)`}>
          <rect x={-22} y={-7} width={44} height={14} rx={3} fill="none" stroke={palette.coral} strokeWidth={1.6} />
          <text y={3} textAnchor="middle" className="iso-mono" fontSize={6.4} fontWeight={700} fill={palette.coral} letterSpacing="0.08em">SIMULATED</text>
        </g>
      </g>
    </g>
  )
}

/* ── Audit trail: log terminal with appended entries ───────────────── */

export function AuditLog({ entries = 4, ...rest }: { entries?: number } & GAttrs) {
  return (
    <g {...rest}>
      <Shadow x={-26} y={-20} w={52} d={40} spread={4} />
      <RoundBlock x={-26} y={-20} w={52} d={40} h={12} r={7} t="slate" />
      <Prism x={-22} y={-18} z={12} w={44} d={5} h={58} t="ink" sw={1.6} />
      <g transform={leftPlane(-19, -13, 68)}>
        <rect x={0} y={0} width={38} height={52} rx={2} fill="#232A44" />
        {Array.from({ length: entries }, (_, i) => (
          <g key={i} className={`audit-row audit-row-${i}`}>
            <circle cx={6} cy={8 + i * 11} r={2.6} fill={palette.mint} />
            <rect x={11} y={6.5 + i * 11} width={22 - (i % 2) * 7} height={3} rx={1.5} fill="#C9CEDA" />
          </g>
        ))}
      </g>
    </g>
  )
}

/* ── Authorization barrier: a wall along world y at x = 0 ──────────── */

export function Barrier({ d = 200, h = 64, slot = 0.5, ...rest }: { d?: number; h?: number; slot?: number } & GAttrs) {
  const y0 = -d / 2
  const sw = 44
  const s0 = y0 + d * slot - sw / 2
  return (
    <g {...rest}>
      <Prism x={-6} y={y0} w={12} d={s0 - y0} h={h} t="amber" />
      <Prism x={-6} y={s0 + sw} w={12} d={y0 + d - s0 - sw} h={h} t="amber" />
      <Prism x={-6} y={s0} z={h - 14} w={12} d={sw} h={14} t="ink" sw={1.6} />
      {[[y0, s0 - y0], [s0 + sw, y0 + d - s0 - sw]].map(([yy, len], k) => (
        <g key={k} transform={rightPlane(6, yy + len, h)}>
          {Array.from({ length: Math.floor(len / 18) }, (_, i) => <path key={i} d={`M${i * 18 + 4} ${h - 4} L${i * 18 + 16} 4`} stroke={INK} strokeWidth={5} opacity={0.85} />)}
        </g>
      ))}
    </g>
  )
}

/* ── Filing cabinet ────────────────────────────────────────────────── */

export function Cabinet({ ...rest }: GAttrs) {
  return (
    <g {...rest}>
      <Shadow x={-14} y={-18} w={28} d={36} spread={3} />
      <Prism x={-14} y={-18} w={28} d={36} h={58} t="#D9D1C5" />
      <g transform={leftPlane(-14, 18, 58)}>
        {[0, 1, 2].map((i) => <g key={i}><rect x={4} y={5 + i * 17} width={20} height={13} rx={1.5} fill="#fff" fillOpacity={0.55} stroke={INK} strokeWidth={1} /><rect x={11} y={10 + i * 17} width={6} height={2.4} rx={1} fill={INK} /></g>)}
      </g>
    </g>
  )
}

/* ── Agent pad: violet platform marking a specialised agent ────────── */

export function AgentPad({ ...rest }: GAttrs) {
  return (
    <g {...rest}>
      <Plate x={-66} y={-66} w={132} d={132} h={6} r={22} t={mix(palette.violet, '#fff', 0.35)} />
    </g>
  )
}
