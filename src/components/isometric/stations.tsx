/**
 * Workstations. Each procurement role has its own silhouette and desk props so
 * the four agents read as distinct functional stations before their labels.
 * The same stations, in warm sand with a chair, represent the human departments
 * of Chapter 02, so the transition into agents keeps visual continuity.
 */
import type { ReactNode } from 'react'
import { INK, P, palette, topPlane, leftPlane, mix, type ToneName } from './geometry'
import { Prism, RoundBlock, Shadow, Cyl, Plate, type GAttrs } from './primitives'
import { PolicyDoc } from './documents'

export type Role = 'validation' | 'rfi' | 'technical' | 'financial' | 'negotiation' | 'approval'

export const ROLE_TONE: Record<Role, string> = {
  validation: palette.blue,
  rfi: palette.blue,
  technical: palette.blue,
  financial: palette.blue,
  negotiation: palette.blue,
  approval: palette.amber,
}

const DESK = { w: 84, d: 54, h: 24, z: 8 }
const TOP = DESK.z + DESK.h

/* ── Role props, drawn on the desk top ─────────────────────────────── */

function Sheet({ x, y, w, d, t = 'paper', children, z = TOP }: { x: number; y: number; w: number; d: number; t?: ToneName | string; children?: ReactNode; z?: number }) {
  return (
    <g>
      <Prism x={x} y={y} z={z} w={w} d={d} h={2} t={t} sw={1.3} />
      <g transform={topPlane(x, y, z + 2)}>{children}</g>
    </g>
  )
}

function Lines({ n = 3, w, x = 4, y = 6, gap = 6, color = INK, o = 0.4 }: { n?: number; w: number; x?: number; y?: number; gap?: number; color?: string; o?: number }) {
  return <>{Array.from({ length: n }, (_, i) => <rect key={i} x={x} y={y + i * gap} width={w * (i % 3 === 2 ? 0.6 : 1)} height={2.4} rx={1} fill={color} opacity={o} />)}</>
}

/** Upright bubble at a world point. */
function Bubble({ at, text, fill = '#fff' }: { at: [number, number, number]; text: string; fill?: string }) {
  const [x, y] = P(...at)
  const w = text.length * 7 + 14
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w / 2 + 1.5} -30 h${w} a6 6 0 0 1 6 6 v8 a6 6 0 0 1 -6 6 h${-w / 2 + 6} l-6 6 l-2 -6 h${-w / 2 + 2} a6 6 0 0 1 -6 -6 v-8 a6 6 0 0 1 6 -6 z`} fill={INK} transform="translate(1.5 1.5)" />
      <path d={`M${-w / 2 + 1.5} -30 h${w} a6 6 0 0 1 6 6 v8 a6 6 0 0 1 -6 6 h${-w / 2 + 6} l-6 6 l-2 -6 h${-w / 2 + 2} a6 6 0 0 1 -6 -6 v-8 a6 6 0 0 1 6 -6 z`} fill={fill} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <text x={4} y={-16} textAnchor="middle" className="iso-mono" fontSize={11} fontWeight={700} fill={INK}>{text}</text>
    </g>
  )
}

function Magnifier({ at }: { at: [number, number, number] }) {
  const [x, y] = P(...at)
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M7 6 L16 16" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <circle r={10} fill="#EAF2FF" fillOpacity={0.85} stroke={INK} strokeWidth={2} />
      <path d="M-5 -3 A6 6 0 0 1 0 -6" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  )
}

function Check({ at, color = palette.mint }: { at: [number, number, number]; color?: string }) {
  const [x, y] = P(...at)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={7.5} fill={INK} transform="translate(1.2 1.2)" />
      <circle r={7.5} fill={color} stroke={INK} strokeWidth={1.3} />
      <path d="M-3.4 0 L-1 2.6 L3.6 -2.6" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

function RoleProps({ role }: { role: Role }) {
  switch (role) {
    case 'validation':
      return (
        <g>
          <Sheet x={-36} y={-16} w={30} d={38}>
            <circle cx={22} cy={30} r={6} fill={palette.coral} stroke={INK} strokeWidth={1} />
            <path d="M19 35 l-2 6 M25 35 l2 6" stroke={palette.coral} strokeWidth={2.2} />
            <rect x={4} y={4} width={18} height={4} rx={1.5} fill={palette.blue} />
            <Lines w={20} y={12} n={3} />
          </Sheet>
          <Sheet x={2} y={-12} w={30} d={20} t="paper">
            <rect x={3} y={3} width={9} height={12} rx={2} fill={mix(palette.blue, '#fff', 0.4)} stroke={INK} strokeWidth={0.8} />
            <Lines w={12} x={15} y={4} n={3} gap={4} />
          </Sheet>
          <Magnifier at={[-20, 4, TOP + 22]} />
          <Check at={[20, 12, TOP + 16]} />
        </g>
      )
    case 'rfi':
      return (
        <g>
          <Sheet x={-36} y={-14} w={28} d={36}>
            <rect x={4} y={4} width={10} height={10} rx={3} fill={palette.amber} stroke={INK} strokeWidth={0.8} />
            <text x={9} y={12} textAnchor="middle" className="iso-mono" fontSize={8} fontWeight={700} fill={INK}>?</text>
            <Lines w={18} y={18} n={3} />
          </Sheet>
          <Sheet x={0} y={-10} w={28} d={34}>
            <Lines w={18} y={5} n={2} />
            <rect x={4} y={18} width={20} height={8} rx={2} fill="none" stroke={palette.amber} strokeWidth={1.4} strokeDasharray="3 2" />
          </Sheet>
          <Bubble at={[-14, -4, TOP + 30]} text="?" fill={palette.amber} />
          {/* clarification feedback loop */}
          {(() => {
            const a = P(-6, 18, TOP + 4), b = P(14, 18, TOP + 4)
            return <path d={`M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${a[1] + 18} ${b[0]} ${b[1]}`} fill="none" stroke={INK} strokeWidth={1.4} markerEnd="url(#iso-arrow)" />
          })()}
        </g>
      )
    case 'technical':
      return (
        <g>
          <Sheet x={-38} y={-18} w={48} d={40} t="#4C6FCC">
            {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M0 ${i * 8 + 4} H48 M${i * 10 + 4} 0 V40`} stroke="#fff" strokeOpacity={0.25} strokeWidth={0.6} />)}
            <circle cx={16} cy={20} r={9} fill="none" stroke="#fff" strokeWidth={1.3} />
            <circle cx={16} cy={20} r={4} fill="none" stroke="#fff" strokeWidth={1.3} />
            <path d="M28 10 H44 M28 10 v-3 M44 10 v-3 M30 30 H44" stroke="#fff" strokeWidth={1.1} />
          </Sheet>
          <Cyl cx={22} cy={-6} z={TOP} r={10} h={10} t="coral" rings={1} />
          <Sheet x={14} y={8} w={22} d={18}>
            {[0, 1, 2].map((i) => <g key={i}><rect x={3} y={3 + i * 5} width={3} height={3} rx={0.6} fill={palette.mint} stroke={INK} strokeWidth={0.5} /><rect x={8} y={4 + i * 5} width={10} height={1.8} rx={0.8} fill={INK} opacity={0.4} /></g>)}
          </Sheet>
          <Check at={[30, 20, TOP + 14]} />
        </g>
      )
    case 'financial':
      return (
        <g>
          <Sheet x={-38} y={-16} w={30} d={38}>
            <rect x={3} y={3} width={24} height={6} rx={1.5} fill={mix(palette.blue, '#fff', 0.4)} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M3 ${14 + i * 6} H27`} stroke={INK} strokeOpacity={0.3} strokeWidth={0.6} />)}
            <rect x={16} y={30} width={11} height={4} rx={1} fill={palette.amber} stroke={INK} strokeWidth={0.6} />
          </Sheet>
          {/* calculator */}
          <Prism x={-2} y={-14} z={TOP} w={22} d={28} h={6} t="ink" sw={1.6} />
          <g transform={topPlane(-2, -14, TOP + 6)}>
            <rect x={3} y={3} width={16} height={6} rx={1.5} fill={palette.mint} />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={3 + (i % 3) * 5.6} y={12 + Math.floor(i / 3) * 4.8} width={4.2} height={3.6} rx={1} fill={i === 8 ? palette.coral : '#8D94AE'} />)}
          </g>
          {/* mini bar chart */}
          {[0, 1, 2].map((i) => <Prism key={i} x={24 + i * 0} y={-16 + i * 9} z={TOP} w={8} d={7} h={[22, 14, 18][i]} t={['mint', 'amber', 'coral'][i] as ToneName} sw={1.3} />)}
          {(() => { const [x, y] = P(8, 22, TOP + 6); return <g transform={`translate(${x} ${y})`}><ellipse rx={8} ry={8} fill={INK} transform="translate(1.2 1.2)" /><ellipse rx={8} ry={8} fill={palette.amber} stroke={INK} strokeWidth={1.3} /><text y={3.5} textAnchor="middle" className="iso-mono" fontSize={9} fontWeight={700} fill={INK}>₹</text></g> })()}
        </g>
      )
    case 'negotiation':
      return (
        <g>
          <Sheet x={-38} y={-16} w={26} d={34}>
            <Lines w={18} y={5} n={2} />
            <rect x={4} y={20} width={18} height={5} rx={1.5} fill="#fff" stroke={INK} strokeWidth={0.6} />
            <path d="M3 22.5 H23" stroke={palette.red} strokeWidth={1.6} />
          </Sheet>
          <Sheet x={0} y={-12} w={26} d={34}>
            <Lines w={18} y={5} n={2} />
            <rect x={4} y={20} width={18} height={5} rx={1.5} fill={palette.mint} stroke={INK} strokeWidth={0.6} />
          </Sheet>
          {(() => {
            const a = P(-22, 20, TOP + 4), b = P(12, 24, TOP + 4)
            return <path d={`M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${a[1] + 20} ${b[0]} ${b[1]}`} fill="none" stroke={INK} strokeWidth={1.4} markerEnd="url(#iso-arrow)" />
          })()}
          <Bubble at={[-20, -6, TOP + 30]} text="₹" />
        </g>
      )
    case 'approval':
      return (
        <g>
          <Sheet x={-36} y={-14} w={30} d={36}>
            <rect x={3} y={3} width={20} height={5} rx={1.5} fill={palette.mint} />
            <Lines w={22} y={12} n={3} />
          </Sheet>
          <Cyl cx={14} cy={2} z={TOP} r={13} h={6} t="ink" />
          <Cyl cx={14} cy={2} z={TOP + 6} r={10} h={5} t="amber" />
        </g>
      )
  }
}

/** Monitor glyph per role, drawn on the screen (local 40 × 22). */
function Screen({ role }: { role: Role }) {
  const g: Record<Role, ReactNode> = {
    validation: <g><rect x={5} y={5} width={9} height={12} rx={2} fill={palette.blue} /><Lines w={16} x={17} y={6} n={3} gap={4} color="#fff" o={0.7} /></g>,
    rfi: <text x={20} y={16} textAnchor="middle" className="iso-mono" fontSize={12} fontWeight={700} fill={palette.amber}>RFI?</text>,
    technical: <g><circle cx={12} cy={11} r={6} fill="none" stroke="#9FB6F5" strokeWidth={1.4} /><path d="M22 6 H35 M22 11 H32 M22 16 H35" stroke="#9FB6F5" strokeWidth={1.4} /></g>,
    financial: <g>{[0, 1, 2, 3].map((i) => <rect key={i} x={6 + i * 8} y={18 - [6, 10, 8, 13][i]} width={5} height={[6, 10, 8, 13][i]} rx={1} fill={i === 3 ? palette.mint : '#9FB6F5'} />)}</g>,
    negotiation: <g><rect x={5} y={5} width={16} height={6} rx={3} fill="#fff" /><rect x={18} y={12} width={16} height={6} rx={3} fill={palette.mint} /></g>,
    approval: <g><circle cx={20} cy={11} r={6} fill="none" stroke={palette.amber} strokeWidth={1.6} /><path d="M17 11 l2.2 2.2 l4 -4.4" stroke={palette.amber} strokeWidth={1.6} fill="none" /></g>,
  }
  return <>{g[role]}</>
}

export interface StationProps extends GAttrs {
  role: Role
  /** Human department version: warm sand, chair, no agent beacon. */
  human?: boolean
  status?: 'idle' | 'running' | 'done' | 'waiting' | 'reused'
}

/** A complete workstation: base plate, desk, monitor and role props. */
export function Workstation({ role, human = false, status: statusProp, ...rest }: StationProps) {
  // Human department desks are the scene, not dormant agents: no idle styling.
  const status = statusProp ?? (human ? undefined : 'idle')
  const t = human ? 'sand' : ROLE_TONE[role]
  const deskTone = human ? '#E9DCCB' : mix(t, '#fff', 0.15)
  const running = status === 'running'
  return (
    <g {...rest} className={`station station-${role} ${status ? `st-${status}` : 'st-human'} ${rest.className ?? ''}`}>
      <Shadow x={-56} y={-56} w={112} d={112} spread={6} round />
      <Plate x={-56} y={-56} w={112} d={112} h={8} r={18} t={human ? 'cream' : mix(t, '#fff', 0.55)} />
      {/* desk */}
      <RoundBlock x={-DESK.w / 2} y={-DESK.d / 2} z={DESK.z} w={DESK.w} d={DESK.d} h={DESK.h} r={8} t={deskTone} />
      {/* drawer on the front face */}
      <g transform={leftPlane(-DESK.w / 2, DESK.d / 2, DESK.z + DESK.h)}>
        <rect x={DESK.w - 30} y={6} width={22} height={8} rx={2} fill="#fff" fillOpacity={0.6} stroke={INK} strokeWidth={1} />
        <rect x={DESK.w - 23} y={9} width={8} height={2} rx={1} fill={INK} />
      </g>
      {/* monitor */}
      <Prism x={-6} y={-DESK.d / 2 + 2} z={TOP} w={12} d={5} h={10} t="ink" sw={1.3} />
      <RoundBlock x={-24} y={-DESK.d / 2 - 2} z={TOP + 10} w={48} d={5} h={30} r={3} t="ink" sw={1.8} />
      <g transform={leftPlane(-21, -DESK.d / 2 + 3, TOP + 37)}>
        <rect x={0} y={0} width={42} height={24} rx={3} fill={human ? '#3A4058' : '#232A44'} />
        <g transform="translate(1 1)"><Screen role={role} /></g>
      </g>
      <RoleProps role={role} />
      {/* chair for human departments */}
      {human && (
        <g>
          <Cyl cx={0} cy={44} z={8} r={6} h={10} t="ink" />
          <Prism x={-12} y={34} z={18} w={24} d={20} h={5} t="slate" sw={1.5} />
          <Prism x={-12} y={50} z={23} w={24} d={4} h={18} t="slate" sw={1.5} />
        </g>
      )}
      {/* agent beacon */}
      {!human && (
        (() => {
          const [bx, by] = P(42, -42, 8)
          return (
            <g transform={`translate(${bx} ${by})`} className="st-beacon">
              <rect x={-2} y={-26} width={4} height={26} fill={INK} />
              <circle cy={-30} r={6} className={running ? 'led' : undefined} fill={status === 'done' ? palette.mint : status === 'waiting' ? palette.amber : status === 'reused' ? palette.violet : running ? palette.coral : '#fff'} stroke={INK} strokeWidth={1.6} />
            </g>
          )
        })()
      )}
    </g>
  )
}

/* ── Supervisor control tower ──────────────────────────────────────── */

export function SupervisorTower({ ...rest }: GAttrs) {
  return (
    <g {...rest}>
      <Shadow x={-50} y={-50} w={100} d={100} spread={6} round />
      <Plate x={-50} y={-50} w={100} d={100} h={8} r={18} t={mix(palette.blue, '#fff', 0.5)} />
      <RoundBlock x={-30} y={-30} z={8} w={60} d={60} h={52} r={10} t="ink" />
      <g transform={leftPlane(-30, 30, 56)}>
        <rect x={6} y={2} width={48} height={30} rx={3} fill="#232A44" />
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={10} y={6 + i * 6.5} width={6} height={4} rx={1} fill="#9FB6F5" /><rect className="sup-bar" style={{ animationDelay: `${i * 0.3}s` }} x={19} y={6 + i * 6.5} width={[30, 22, 26, 16][i]} height={4} rx={1} fill={[palette.mint, palette.amber, palette.mint, palette.blue][i]} /></g>)}
      </g>
      <RoundBlock x={-22} y={-22} z={60} w={44} d={44} h={10} r={8} t="blue" />
      <Cyl cx={0} cy={0} z={70} r={8} h={16} t="blue" />
      {(() => { const [x, y] = P(0, 0, 86); return <circle cx={x} cy={y - 4} r={6} className="beacon" fill={palette.blue} stroke={INK} strokeWidth={1.6} /> })()}
    </g>
  )
}

/* ── Compliance gate ───────────────────────────────────────────────── */

/**
 * Physical inspection gateway. `state` controls the barrier and lights:
 * hold = barrier down and red light, pass = barrier raised and green light.
 */
export function ComplianceGate({ state = 'idle', policy = true, ...rest }: { state?: 'idle' | 'hold' | 'pass' } & { policy?: boolean } & GAttrs) {
  const open = state === 'pass'
  const pivot = P(-44, 0, 50)
  return (
    <g {...rest} className={`gate gate-${state} ${rest.className ?? ''}`}>
      <Shadow x={-64} y={-26} w={128} d={52} spread={6} round />
      <Plate x={-64} y={-26} w={128} d={52} h={6} r={12} t="neutral" />
      <RoundBlock x={-60} y={-12} z={6} w={18} d={24} h={70} r={6} t="slate" />
      <RoundBlock x={42} y={-12} z={6} w={18} d={24} h={70} r={6} t="slate" />
      {/* lights */}
      {(() => {
        const a = P(-51, 0, 76), b = P(51, 0, 76)
        return (
          <g>
            <circle cx={a[0]} cy={a[1] - 6} r={6.5} fill={state === 'hold' ? palette.red : '#E8C9C9'} stroke={INK} strokeWidth={1.5} className={state === 'hold' ? 'led' : undefined} />
            <circle cx={b[0]} cy={b[1] - 6} r={6.5} fill={state === 'pass' ? palette.mint : '#CFE6DD'} stroke={INK} strokeWidth={1.5} className={state === 'pass' ? 'led' : undefined} />
          </g>
        )
      })()}
      {/* barrier arm */}
      <g style={{ transformOrigin: `${pivot[0]}px ${pivot[1]}px`, transform: open ? 'rotate(-32deg)' : 'none', transition: 'transform .7s cubic-bezier(.2,.7,.2,1)' }} className="gate-arm">
        <Prism x={-44} y={-4} z={44} w={88} d={8} h={10} t={palette.red} sw={1.8} />
        <g transform={leftPlane(-44, 4, 54)}>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={10 + i * 20} y={1} width={9} height={8} fill="#fff" opacity={0.85} transform={`skewX(-20)`} />)}
        </g>
      </g>
      {policy && <g transform={`translate(${P(78, 6, 0)[0]} ${P(78, 6, 0)[1]})`}><PolicyDoc /></g>}
    </g>
  )
}

/* ── Human approval console ────────────────────────────────────────── */

export function ApprovalConsole({ approved = false, ...rest }: { approved?: boolean } & GAttrs) {
  const seal = P(16, 4, 44)
  return (
    <g {...rest} className={`approval ${approved ? 'is-approved' : ''} ${rest.className ?? ''}`}>
      <Shadow x={-58} y={-50} w={116} d={100} spread={6} round />
      <Plate x={-58} y={-50} w={116} d={100} h={8} r={18} t={approved ? '#DDF2EA' : '#FBEFD2'} />
      <RoundBlock x={-44} y={-30} z={8} w={88} d={60} h={28} r={10} t={approved ? 'mint' : 'amber'} />
      {/* recommendation card standing on the back edge */}
      <Prism x={-36} y={-30} z={36} w={40} d={4} h={4} t="ink" sw={1.3} />
      <g transform={leftPlane(-34, -26, 70)}>
        <rect x={0} y={0} width={36} height={32} rx={3} fill="#fff" stroke={INK} strokeWidth={1.6} />
        <rect x={4} y={4} width={18} height={4} rx={1.5} fill={palette.mint} />
        <Lines w={26} y={12} n={3} gap={5} />
      </g>
      {/* seal button */}
      <Cyl cx={16} cy={4} z={36} r={15} h={4} t="ink" />
      <Cyl cx={16} cy={4} z={40} r={12} h={5} t={approved ? 'mint' : 'paper'} />
      <g transform={`translate(${seal[0]} ${seal[1] - 2})`}>
        {approved ? <path d="M-6 0 L-2 4 L6 -4" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /> : <circle r={4} fill="none" stroke={INK} strokeWidth={1.6} strokeDasharray="2 2" />}
      </g>
      {/* PO output slot */}
      <g transform={leftPlane(-44, 30, 30)}>
        <rect x={52} y={6} width={28} height={5} rx={2} fill={INK} />
      </g>
    </g>
  )
}
