/**
 * Infrastructure objects: the Superlinked SIE engine (recurring centrepiece),
 * specialist model modules, catalogue database, semantic engine and reranker.
 */
import type { ReactNode } from 'react'
import { ScanLine, AudioLines, Braces, Waypoints, ListOrdered, ShieldCheck, Brain, FileText, Table2 } from 'lucide-react'
import { INK, P, palette, topPlane, leftPlane, rightPlane, mix, type ToneName } from './geometry'
import { Prism, RoundBlock, Shadow, Cyl, Plate, FaceText, type GAttrs } from './primitives'
import { Pill } from './annotations'

export type EngineState = 'idle' | 'receive' | 'extract' | 'transcribe' | 'embed' | 'retrieve' | 'rerank' | 'structure' | 'guard' | 'output'

export const ENGINE_STATE_LABEL: Record<EngineState, string> = {
  idle: 'idle',
  receive: 'receiving inputs',
  extract: 'OCR · extracting text',
  transcribe: 'transcribing audio',
  embed: 'generating embeddings',
  retrieve: 'retrieving evidence',
  rerank: 'reranking candidates',
  structure: 'structured extraction',
  guard: 'safety review',
  output: 'producing output',
}

/** Specialist modules hosted on SIE, in bay order. */
export const SIE_MODULES = [
  { id: 'ocr', code: 'lightonocr', tone: palette.coral },
  { id: 'whisper', code: 'whisper', tone: palette.violet },
  { id: 'qwen', code: 'qwen', tone: palette.coral },
  { id: 'bge', code: 'bge-m3', tone: palette.violet },
  { id: 'rerank', code: 'qwen3-reranker', tone: palette.violet },
  { id: 'guard', code: 'qwen3guard', tone: palette.mint },
  { id: 'fallback', code: 'reasoning fallback', tone: '#B8BED0' },
] as const

const STATE_MODULE: Partial<Record<EngineState, string>> = { extract: 'ocr', transcribe: 'whisper', structure: 'qwen', embed: 'bge', retrieve: 'bge', rerank: 'rerank', guard: 'guard' }

/** Screen anchors (relative to the engine origin, before scale) for flows. */
export const ENGINE_PORTS = {
  in: { x: P(-10, 112, 10)[0], y: P(-10, 112, 10)[1] },
  out: { x: P(112, -10, 10)[0], y: P(112, -10, 10)[1] },
  top: { x: 0, y: P(0, 0, 112)[1] },
}

function StateGlyph({ state }: { state: EngineState }) {
  // drawn in a 56 × 56 local box on the top display
  const c = palette.mint
  switch (state) {
    case 'extract':
      return <g>{[8, 18, 28, 38].map((y, i) => <rect key={i} x={8} y={y} width={i % 2 ? 30 : 40} height={4} rx={2} fill="#8D94AE" />)}<rect className="glyph-scan" x={4} y={6} width={48} height={3} rx={1.5} fill={palette.coral} /></g>
    case 'transcribe':
      return <g>{[10, 18, 30, 22, 36, 26, 14, 24, 12].map((h, i) => <rect key={i} className="wave-bar" style={{ animationDelay: `${i * 0.07}s` }} x={6 + i * 5.2} y={28 - h / 2} width={3} height={h} rx={1.5} fill={c} />)}</g>
    case 'embed':
    case 'retrieve':
      return <g>{[[12, 14], [30, 10], [44, 22], [20, 34], [38, 42], [10, 46]].map(([x, y], i) => <circle key={i} className="glyph-node" style={{ animationDelay: `${i * 0.15}s` }} cx={x} cy={y} r={3.4} fill={i === 2 ? palette.coral : palette.violet} />)}<path d="M12 14 L30 10 L44 22 L38 42 L20 34 Z M20 34 L10 46" fill="none" stroke="#8D94AE" strokeWidth={1} /></g>
    case 'rerank':
      return <g>{[0, 1, 2, 3].map((i) => <rect key={i} className="glyph-bar" style={{ animationDelay: `${i * 0.2}s` }} x={8} y={8 + i * 11} width={40 - i * 8} height={7} rx={2} fill={i === 0 ? palette.coral : '#8D94AE'} />)}</g>
    case 'structure':
      return <g><text x={6} y={22} className="iso-mono" fontSize={16} fontWeight={700} fill={palette.coral}>{'{ }'}</text>{[28, 36, 44].map((y) => <rect key={y} x={8} y={y} width={36} height={4} rx={2} fill="#8D94AE" />)}</g>
    case 'guard':
      return <g transform="translate(28 28)"><path d="M0 -18 L15 -11 V2 Q15 13 0 19 Q-15 13 -15 2 V-11 Z" fill={c} stroke="#fff" strokeWidth={1.5} /><path d="M-6 0 L-1.5 4.5 L7 -5" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" /></g>
    case 'output':
      return <g><path d="M10 28 H42 M32 18 L44 28 L32 38" fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></g>
    case 'receive':
      return <g><path d="M44 28 H12 M22 18 L10 28 L22 38" fill="none" stroke={palette.amber} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></g>
    default:
      return <g>{[0, 1, 2].map((i) => <circle key={i} cx={16 + i * 12} cy={28} r={3} fill="#8D94AE" />)}</g>
  }
}

/**
 * The Superlinked SIE inference engine: base plate, chassis with module bays,
 * data channel band, upper processing deck with a state display and beacon.
 */
export function SuperlinkedEngine({ state = 'idle', exploded = false, label = true, dim = false, ...rest }: { state?: EngineState; exploded?: boolean; label?: boolean; dim?: boolean } & GAttrs) {
  const busy = state !== 'idle'
  const activeMod = STATE_MODULE[state]
  const ch = 44 // chassis height
  const lift = exploded ? 78 : 0
  return (
    <g {...rest} className={`sl-engine ${busy ? 'is-busy' : ''} ${dim ? 'is-dim' : ''} ${rest.className ?? ''}`}>
      <Shadow x={-110} y={-110} w={220} d={220} spread={10} opacity={0.16} round />
      <Plate x={-110} y={-110} w={220} d={220} h={10} r={22} t="sand" />
      {/* plate rim marks */}
      <g transform={topPlane(-110, -110, 10)}>
        <rect x={12} y={12} width={196} height={196} rx={16} fill="none" stroke={INK} strokeOpacity={0.22} strokeDasharray="5 6" />
      </g>

      {/* chassis */}
      <RoundBlock x={-76} y={-76} z={10} w={152} d={152} h={ch} r={16} t="coral" />
      {/* vents + nameplate on the left face */}
      <g transform={leftPlane(-76, 76, 10 + ch)}>
        {label && (
          <g>
            <rect x={14} y={8} width={92} height={15} rx={4} fill={INK} />
            <text x={60} y={18.6} textAnchor="middle" className="iso-mono" fontSize={8.6} fontWeight={700} letterSpacing="0.1em" fill="#fff">SUPERLINKED SIE</text>
          </g>
        )}
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={14 + i * 16} y={29} width={10} height={8} rx={2} fill={INK} opacity={0.28} />)}
        <circle cx={126} cy={16} r={3} className={busy ? 'led' : undefined} fill={busy ? palette.mint : '#B8BED0'} stroke={INK} strokeWidth={1} />
      </g>
      {/* module bays on the right face */}
      <g transform={rightPlane(76, 76, 10 + ch)}>
        {SIE_MODULES.slice(0, 6).map((m, i) => {
          const on = activeMod === m.id
          return (
            <g key={m.id} className={`bay bay-${m.id} ${on ? 'on' : ''}`}>
              <rect x={10 + i * 22} y={7} width={17} height={28} rx={3} fill={exploded ? '#2A2F43' : on ? m.tone : mix(m.tone, '#fff', 0.35)} stroke={INK} strokeWidth={1.3} />
              {!exploded && <rect x={13 + i * 22} y={12} width={11} height={2.4} rx={1} fill={INK} opacity={0.45} />}
              {!exploded && <circle cx={18.5 + i * 22} cy={29} r={2.2} className={on ? 'led' : undefined} fill={on ? '#fff' : INK} opacity={on ? 1 : 0.4} />}
            </g>
          )
        })}
      </g>
      {/* ports */}
      <g>
        <ellipse cx={ENGINE_PORTS.in.x} cy={ENGINE_PORTS.in.y} rx={9} ry={5} fill={INK} />
        <ellipse cx={ENGINE_PORTS.in.x} cy={ENGINE_PORTS.in.y} rx={5} ry={2.8} fill={palette.amber} />
        <ellipse cx={ENGINE_PORTS.out.x} cy={ENGINE_PORTS.out.y} rx={9} ry={5} fill={INK} />
        <ellipse cx={ENGINE_PORTS.out.x} cy={ENGINE_PORTS.out.y} rx={5} ry={2.8} fill={palette.mint} />
      </g>

      {/* exploded: specialist modules float between chassis and deck */}
      {exploded && (
        <g className="eng-modules">
          {SIE_MODULES.map((m, i) => {
            const a = Math.PI * (0.92 + (i / (SIE_MODULES.length - 1)) * 1.16)
            const wx = Math.cos(a) * 118
            const wy = Math.sin(a) * 118
            const [sx, sy] = P(wx, wy, 10 + ch + 24)
            return (
              <g key={m.id} className={`eng-mod eng-mod-${m.id}`}>
                <g transform={`translate(${sx} ${sy})`}>
                  <RoundBlock x={-15} y={-15} w={30} d={30} h={16} r={7} t={m.tone} />
                  <Pill x={0} y={-44} text={m.code} tone={m.id === 'fallback' ? 'paper' : m.id === 'guard' ? 'mint' : m.tone === palette.coral ? 'coral' : 'violet'} size={10} />
                </g>
              </g>
            )
          })}
        </g>
      )}

      {/* upper deck */}
      <g className="eng-lid" style={{ transform: `translateY(${-lift}px)`, transition: 'transform .9s cubic-bezier(.2,.7,.2,1)' }}>
        <RoundBlock x={-66} y={-66} z={10 + ch} w={132} d={132} h={12} r={14} t="cream" />
        {/* structured-data channels on the band */}
        <g transform={leftPlane(-66, 66, 10 + ch + 12)}>
          {[0, 1, 2, 3].map((i) => <rect key={i} className={busy ? 'channel-run' : undefined} style={{ animationDelay: `${i * 0.25}s` }} x={10 + i * 30} y={4} width={20} height={4} rx={2} fill={i % 2 ? palette.mint : palette.amber} stroke={INK} strokeWidth={0.8} />)}
        </g>
        <g transform={rightPlane(66, 66, 10 + ch + 12)}>
          {[0, 1, 2, 3].map((i) => <rect key={i} className={busy ? 'channel-run' : undefined} style={{ animationDelay: `${0.12 + i * 0.25}s` }} x={10 + i * 30} y={4} width={20} height={4} rx={2} fill={i % 2 ? palette.violet : palette.mint} stroke={INK} strokeWidth={0.8} />)}
        </g>
        <RoundBlock x={-56} y={-56} z={10 + ch + 12} w={112} d={112} h={26} r={14} t="coral" />
        {/* state display */}
        <g transform={topPlane(-38, -38, 10 + ch + 38)}>
          <rect x={0} y={0} width={76} height={76} rx={10} fill="#2A2F43" stroke={INK} strokeWidth={1.8} />
          <rect x={4} y={4} width={68} height={68} rx={7} fill="none" stroke="#3E4560" />
          <g transform="translate(10 10)" key={state}><StateGlyph state={state} /></g>
        </g>
        {/* status LEDs on deck front */}
        <g transform={leftPlane(-56, 56, 10 + ch + 38)}>
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={16 + i * 11} cy={13} r={2.6} className={busy ? 'led' : undefined} style={{ animationDelay: `${i * 0.18}s` }} fill={busy ? (i === 0 ? palette.mint : '#fff') : '#E9B3A6'} stroke={INK} strokeWidth={0.9} />)}
        </g>
        {/* beacon */}
        <Cyl cx={44} cy={-44} z={10 + ch + 38} r={6} h={18} t="ink" />
        {(() => {
          const [bx, by] = P(44, -44, 10 + ch + 38 + 18)
          return <circle cx={bx} cy={by - 4} r={5.5} className={busy ? 'beacon' : undefined} fill={busy ? palette.mint : '#B8BED0'} stroke={INK} strokeWidth={1.5} />
        })()}
      </g>
    </g>
  )
}

/* ── Model module ──────────────────────────────────────────────────── */

const MOD_ICON: Record<string, (p: { x: number; y: number }) => ReactNode> = {
  ocr: (p) => <ScanLine {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  whisper: (p) => <AudioLines {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  qwen: (p) => <Braces {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  bge: (p) => <Waypoints {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  rerank: (p) => <ListOrdered {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  guard: (p) => <ShieldCheck {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  reason: (p) => <Brain {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  pdf: (p) => <FileText {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
  parser: (p) => <Table2 {...p} width={20} height={20} strokeWidth={2.2} color={INK} />,
}

/**
 * A specialist processing module: rounded block, icon on the top face, two-line
 * label on the front, and a kind-specific detail strip on the front face.
 */
export function ModelModule({ kind, title, sub, t = 'coral', size = 84, h = 40, active = false, ...rest }: { kind: keyof typeof MOD_ICON | string; title: string; sub?: string; t?: ToneName | string; size?: number; h?: number; active?: boolean } & GAttrs) {
  const s = size
  const x = -s / 2
  const [tx, ty] = P(0, 0, h)
  const icon = MOD_ICON[kind]
  return (
    <g {...rest} className={`mod ${active ? 'is-active' : ''} ${rest.className ?? ''}`}>
      <Shadow x={x} y={x} w={s} d={s} spread={6} round />
      <RoundBlock x={x} y={x} w={s} d={s} h={h} r={14} t={t} sw={active ? 2.6 : 2} />
      {icon && <g transform={`translate(${tx - 10} ${ty - 11})`}>{icon({ x: 0, y: 0 })}</g>}
      {/* detail strip */}
      <g transform={leftPlane(x, s / 2, h)}>
        {kind === 'ocr' && <rect className="mod-scan" x={8} y={h - 14} width={s - 16} height={4} rx={2} fill={INK} opacity={0.6} />}
        {kind === 'whisper' && [6, 10, 14, 8, 12, 6, 9].map((b, i) => <rect key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} x={10 + i * 8} y={h - 8 - b} width={3} height={b} rx={1.5} fill={INK} opacity={0.55} />)}
        {kind === 'rerank' && [0, 1, 2].map((i) => <rect key={i} x={10} y={h - 22 + i * 6} width={40 - i * 10} height={4} rx={2} fill={INK} opacity={0.5} />)}
      </g>
      {s >= 140
        ? <FaceText x={0} y={s / 2 - h / 2 + 3} lines={sub ? [title, sub] : [title]} size={12} />
        : <Pill x={0} y={s / 2 + 16} text={sub ? `${title} · ${sub}` : title} tone="paper" size={10} bold />}
    </g>
  )
}

/* ── Catalogue database ────────────────────────────────────────────── */

export function Catalogue({ r = 36, records = true, label = 'catalogue', ...rest }: { r?: number; records?: boolean; label?: string } & GAttrs) {
  const rx = r * 1.2247, ry = r * 0.7071
  const discs = [0, 22, 44]
  return (
    <g {...rest}>
      <Shadow x={-r} y={-r} w={r * 2} d={r * 2} spread={8} round />
      {discs.map((z, i) => (
        <g key={z}>
          <Cyl r={r} h={18} z={z} t={i === 2 ? 'violet' : 'neutral'} />
          <rect x={-10} y={-z - 5 + ry * 0.55} width={20} height={5} rx={2.5} fill="#fff" stroke={INK} strokeWidth={1.2} />
        </g>
      ))}
      <g transform={`translate(0 ${-62})`}>
        <ellipse rx={rx * 0.55} ry={ry * 0.55} fill="none" stroke={INK} strokeOpacity={0.35} strokeDasharray="3 3" />
      </g>
      {records && (
        <g className="cat-records">
          {[-1, 0, 1].map((k) => {
            const [sx, sy] = P(k * 16, -k * 16, 80 + Math.abs(k) * -6)
            return (
              <g key={k} className={`cat-rec cat-rec-${k + 1}`} transform={`translate(${sx} ${sy})`}>
                <rect x={-14 + 1.5} y={-9 + 1.5} width={28} height={18} rx={4} fill={INK} />
                <rect x={-14} y={-9} width={28} height={18} rx={4} fill={k === 0 ? '#FBE7BC' : '#fff'} stroke={INK} strokeWidth={1.3} />
                <rect x={-9} y={-4} width={18} height={2.6} rx={1} fill={INK} opacity={0.5} />
                <rect x={-9} y={1} width={11} height={2.4} rx={1} fill={INK} opacity={0.3} />
              </g>
            )
          })}
        </g>
      )}
      {label && <FaceText x={0} y={ry + 26} lines={[label]} size={11} weight={600} />}
    </g>
  )
}

/* ── Semantic matching engine ──────────────────────────────────────── */

export function SemanticEngine({ size = 104, ...rest }: { size?: number } & GAttrs) {
  const s = size, x = -s / 2
  const nodes: [number, number][] = [[18, 20], [46, 14], [78, 26], [30, 48], [62, 54], [86, 70], [22, 80], [52, 84]]
  return (
    <g {...rest}>
      <Shadow x={x} y={x} w={s} d={s} spread={8} round />
      <RoundBlock x={x} y={x} w={s} d={s} h={30} r={16} t="violet" />
      <g transform={topPlane(x + 4, x + 4, 30)}>
        <rect x={4} y={4} width={s - 16} height={s - 16} rx={10} fill={mix(palette.violet, '#fff', 0.7)} stroke={INK} strokeWidth={1.2} />
        <path d="M18 20 L46 14 L78 26 L62 54 L30 48 Z M30 48 L22 80 L52 84 L62 54 L86 70" fill="none" stroke={INK} strokeWidth={1} opacity={0.5} />
        {nodes.map(([nx, ny], i) => <circle key={i} className="vec-node" style={{ animationDelay: `${i * 0.12}s` }} cx={nx * (s - 16) / 96 + 4} cy={ny * (s - 16) / 96 + 4} r={i === 4 ? 5.5 : 4} fill={i === 4 ? palette.coral : palette.violet} stroke={INK} strokeWidth={1.1} />)}
      </g>
      <g transform={leftPlane(x, -x, 30)}>
        <rect x={12} y={9} width={s - 24} height={10} rx={3} fill="#2A2F43" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={16 + i * 14} y={12} width={9} height={4} rx={1.5} fill={i < 3 ? palette.mint : '#5A6180'} />)}
      </g>
    </g>
  )
}

/* ── Reranker ──────────────────────────────────────────────────────── */

export interface RankItem { id: string; label: string; strong?: boolean }

/**
 * Reranking station: candidate slots on a plate. Items move to the slot given
 * by `order` (array of ids top→bottom), animated with a CSS transition.
 */
export function Reranker({ items, order, w = 150, ...rest }: { items: RankItem[]; order: string[]; w?: number } & GAttrs) {
  const slotD = 30
  const d = items.length * slotD + 20
  const x = -w / 2, y = -d / 2
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={8} round />
      <Plate x={x} y={y} w={w} d={d} h={12} r={14} t="neutral" />
      {items.map((_, i) => (
        <g key={i} transform={topPlane(x + 10, y + 10 + i * slotD, 12)}>
          <rect x={0} y={2} width={w - 20} height={slotD - 6} rx={5} fill="none" stroke={INK} strokeOpacity={0.35} strokeDasharray="4 3" />
        </g>
      ))}
      {items.map((it) => {
        const slot = Math.max(0, order.indexOf(it.id))
        const [ox, oy] = P(0, slot * slotD, 0)
        return (
          <g key={it.id} className={`rr-card rr-card-${it.id}`} style={{ transform: `translate(${ox}px, ${oy}px)`, transition: 'transform .8s cubic-bezier(.65,0,.35,1)' }}>
            <Prism x={x + 14} y={y + 13} z={12} w={w - 28} d={slotD - 12} h={7} t={slot === 0 ? 'mint' : 'paper'} sw={1.6} />
            {(() => {
              const [lx, ly] = P(x + 14, y + 13 + slotD - 12, 19)
              return <text x={lx + 6} y={ly + 4} className="iso-mono" fontSize={9.5} fontWeight={slot === 0 ? 700 : 500} fill={INK} transform={`rotate(30 ${lx} ${ly})`}>#{slot + 1} {it.label}</text>
            })()}
          </g>
        )
      })}
    </g>
  )
}
