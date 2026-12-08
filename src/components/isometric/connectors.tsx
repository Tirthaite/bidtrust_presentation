/**
 * Data-flow connectors and the information tokens that travel along them.
 * Connectors carry a state so a held quotation visibly stops and an active
 * route is emphasised; inactive routes stay readable.
 */
import type { ReactNode } from 'react'
import { INK, palette } from './geometry'

export type FlowState = 'idle' | 'active' | 'done' | 'blocked' | 'conditional' | 'feedback' | 'reused'

const FLOW_COLOR: Record<FlowState, string> = {
  idle: INK,
  active: palette.coral,
  done: palette.mint,
  blocked: palette.red,
  conditional: palette.amber,
  feedback: palette.blue,
  reused: palette.violet,
}

export interface FlowProps {
  d: string
  state?: FlowState
  /** Arrowhead at the end, start, or both. */
  arrow?: 'end' | 'start' | 'both' | 'none'
  /** Override accent colour for the active overlay. */
  color?: string
  width?: number
  className?: string
  id?: string
  'data-focus'?: string
}

/**
 * A connector: cream halo for separation, ink base line with arrowheads, and a
 * coloured moving overlay when active.
 */
export function Flow({ d, state = 'idle', arrow = 'end', color, width = 1.8, className = '', id, ...rest }: FlowProps) {
  const accent = color ?? FLOW_COLOR[state]
  const dashed = state === 'conditional' || state === 'feedback' || state === 'reused'
  const ms = arrow === 'start' || arrow === 'both' ? `url(#${state === 'blocked' ? 'iso-arrow-red' : 'iso-arrow'})` : undefined
  const me = arrow === 'end' || arrow === 'both' ? `url(#${state === 'blocked' ? 'iso-arrow-red' : 'iso-arrow'})` : undefined
  return (
    <g className={`flow flow-${state} ${className}`} data-focus={rest['data-focus']}>
      <path d={d} fill="none" stroke="#FAF6EF" strokeWidth={width + 5} strokeLinecap="round" opacity={0.9} />
      <path id={id} d={d} fill="none" stroke={state === 'blocked' ? palette.red : INK} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '6 5' : undefined} markerStart={ms} markerEnd={me} opacity={state === 'idle' ? 0.7 : 1} />
      {(state === 'active' || state === 'done' || state === 'feedback' || state === 'reused') && (
        <path className="flow-run" d={d} fill="none" stroke={accent} strokeWidth={width + 1.6} strokeLinecap="round" strokeDasharray="2 14" />
      )}
    </g>
  )
}

/* ── Tokens: miniature information objects ─────────────────────────── */

export type TokenKind = 'doc' | 'record' | 'audio' | 'vector' | 'evidence' | 'check' | 'hold' | 'coin' | 'question' | 'text'

/** A small information token drawn around (0,0). */
export function Token({ kind, color }: { kind: TokenKind; color?: string }) {
  const c = color ?? TOKEN_COLOR[kind]
  const body = (inner: ReactNode, w = 22, h = 16) => (
    <g>
      <rect x={-w / 2 + 1.5} y={-h / 2 + 1.5} width={w} height={h} rx={4} fill={INK} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={c} stroke={INK} strokeWidth={1.4} />
      {inner}
    </g>
  )
  switch (kind) {
    case 'doc':
      return (
        <g>
          <path d="M-7 -10 H4 L8 -6 V10 H-7 Z" fill={INK} transform="translate(1.5 1.5)" />
          <path d="M-7 -10 H4 L8 -6 V10 H-7 Z" fill="#fff" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M-4 -4 H5 M-4 0 H5 M-4 4 H2" stroke={c} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      )
    case 'record':
      return body(<path d="M-6 -3 H6 M-6 1 H3 M-6 5 H5" stroke={INK} strokeWidth={1.3} strokeLinecap="round" opacity={0.7} />)
    case 'audio':
      return body(<path d="M-7 0 V0 M-4 -4 V4 M-1 -6 V6 M2 -3 V3 M5 -5 V5" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />)
    case 'vector':
      return body(<g fill={INK}><circle cx={-5} cy={-2} r={1.8} /><circle cx={0} cy={3} r={1.8} /><circle cx={5} cy={-3} r={1.8} /><path d="M-5 -2 L0 3 L5 -3" stroke={INK} strokeWidth={1} fill="none" /></g>)
    case 'evidence':
      return body(<g><path d="M-6 -3 H3 M-6 1 H6" stroke={INK} strokeWidth={1.3} strokeLinecap="round" opacity={0.6} /><rect x={-7} y={3} width={8} height={3} rx={1} fill={INK} /></g>)
    case 'check':
      return (
        <g>
          <circle r={9} fill={INK} transform="translate(1.5 1.5)" />
          <circle r={9} fill={c} stroke={INK} strokeWidth={1.4} />
          <path d="M-4 0 L-1 3 L4 -3" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
    case 'hold':
      return (
        <g>
          <circle r={9} fill={INK} transform="translate(1.5 1.5)" />
          <circle r={9} fill={c} stroke={INK} strokeWidth={1.4} />
          <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
        </g>
      )
    case 'question':
      return (
        <g>
          <circle r={9} fill={INK} transform="translate(1.5 1.5)" />
          <circle r={9} fill={c} stroke={INK} strokeWidth={1.4} />
          <text y={4} textAnchor="middle" className="iso-mono" fontSize={11} fontWeight={700} fill={INK}>?</text>
        </g>
      )
    case 'coin':
      return (
        <g>
          <ellipse rx={9} ry={9} fill={INK} transform="translate(1.5 1.5)" />
          <ellipse rx={9} ry={9} fill={c} stroke={INK} strokeWidth={1.4} />
          <text y={4} textAnchor="middle" className="iso-mono" fontSize={10} fontWeight={700} fill={INK}>₹</text>
        </g>
      )
    case 'text':
      return body(<path d="M-6 -2 H6 M-6 2 H2" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />, 20, 12)
  }
}

const TOKEN_COLOR: Record<TokenKind, string> = {
  doc: palette.coral,
  record: '#C9E9DC',
  audio: '#DAD3F6',
  vector: '#DAD3F6',
  evidence: '#FBE7BC',
  check: palette.mint,
  hold: palette.red,
  coin: palette.amber,
  question: palette.amber,
  text: '#FFFFFF',
}

/**
 * Token travelling along a path (SMIL). Ambient only: it is hidden for
 * reduced motion and paused off-screen by the scene wrapper.
 */
export function Packet({ path, kind, color, dur = 3.2, delay = 0, scale = 1 }: { path: string; kind: TokenKind; color?: string; dur?: number; delay?: number; scale?: number }) {
  return (
    <g className="packet" opacity={0}>
      <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
      <animate attributeName="opacity" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.1;0.85;1" />
      <g transform={`scale(${scale})`}><Token kind={kind} color={color} /></g>
    </g>
  )
}

/** Port: the connection socket drawn where a flow meets an object. */
export function Port({ x, y, color = '#fff' }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={6.5} ry={3.8} fill={INK} />
      <ellipse rx={4} ry={2.3} fill={color} />
    </g>
  )
}

