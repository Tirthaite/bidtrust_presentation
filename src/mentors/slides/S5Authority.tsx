import type { CSSProperties } from 'react'
/** Section 5: AI understands, code verifies, humans decide. */
import { ArrowRight } from 'lucide-react'
import { Flow, Packet, Plate, Shadow, Prism, RoundBlock, Token, Workstation, ApprovalConsole, palette, INK, type Role } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import { AgentPad, At, AuditLog, Barrier, Module, Padlock, Person, SimPO, sp, wd, type Glyph } from '../art/kit'
import { intelligence, proof } from '../data'
import { Glow, Mark, Rings, Trail } from '../art/deco'

const W = 1600, H = 700
const O = { x: 0, y: 0 }
/** Screen offset → world (x, y) on the ground plane. */
const ws = (sx: number, sy: number): [number, number] => { const a = sx / 0.866; return [(a + 2 * sy) / 2, (2 * sy - a) / 2] }

const L1 = { c: { x: 345, y: 455 }, s: 160, z: 0 }
const L2 = { c: { x: 872, y: 405 }, s: 150, z: 44 }
const L3 = { c: { x: 1345, y: 335 }, s: 110, z: 88 }
const EXT = { x: 625, y: 622 }
const PH = 12 // plate height

const GLYPH: Record<string, Glyph> = { ocr: 'ocr', qwen: 'braces', bge: 'vec', rerank: 'rank', deepseek: 'chat', whisper: 'wave', guard: 'shield' }
const L1_POS: [number, number][] = [[-210, -34], [-70, -34], [70, -34], [210, -34], [-140, 62], [0, 62], [140, 62]]

const AGENTS: { role: Role; status: 'reused' | 'running' }[] = [
  { role: 'validation', status: 'reused' }, { role: 'rfi', status: 'reused' }, { role: 'technical', status: 'reused' }, { role: 'financial', status: 'running' },
]
const CAPS: { glyph: Glyph; t: string; name: string; sub: string }[] = [
  { glyph: 'calc', t: 'blue', name: 'financial maths', sub: 'deterministic' },
  { glyph: 'cite', t: 'blue', name: 'citations', sub: 'verified' },
  { glyph: 'shield', t: 'blue', name: 'policy', sub: 'enforced' },
  { glyph: 'podium', t: 'blue', name: 'ranking', sub: 'suppliers' },
]

const top = (L: { z: number }) => L.z + PH

// Connections (screen space)
const p1 = sp(L1.c, ...ws(250, -10), PH)
const p2 = sp(L2.c, ...ws(-250, 10), top(L2))
const EVID = `M${p1.x} ${p1.y} C${p1.x + 60} ${p1.y - 10}, ${p2.x - 70} ${p2.y + 20}, ${p2.x} ${p2.y}`
const g1 = { x: EXT.x + 40, y: EXT.y - 30 }
const g2 = sp(L2.c, ...ws(-60, 120), top(L2))
const EXT_D = `M${g1.x} ${g1.y} C${g1.x + 60} ${g1.y - 10}, ${g2.x - 40} ${g2.y + 40}, ${g2.x} ${g2.y}`
const r1 = sp(L2.c, ...ws(240, -20), top(L2))
const slot = sp(L3.c, -110, 0, top(L3) + 20)
const REC = `M${r1.x} ${r1.y} C${r1.x + 70} ${r1.y - 10}, ${slot.x - 80} ${slot.y + 10}, ${slot.x} ${slot.y}`
const REC_IN = wd(L3.c, [[-110, 0, top(L3) + 20], [-60, 0, top(L3) + 20], [-60, -40, top(L3) + 20]], 12)

function Terrace({ L, t, rim }: { L: { c: { x: number; y: number }; s: number; z: number }; t: string; rim: string }) {
  const s = L.s
  return (
    <g>
      <Shadow x={-s} y={-s} w={s * 2} d={s * 2} spread={14} opacity={0.18} round />
      {L.z > 0 && <RoundBlock x={-s + 8} y={-s + 8} w={s * 2 - 16} d={s * 2 - 16} h={L.z} r={22} t={rim} />}
      <Plate x={-s} y={-s} z={L.z} w={s * 2} d={s * 2} h={PH} r={26} t={t} />
    </g>
  )
}

export function S5Authority() {
  const build: Build = (tl, q) => {
    tl.from(q('.s5-proof > *'), { y: 18, opacity: 0, stagger: 0.1, duration: 0.5 }, 0.45)
    tl.from(q('.s5-l1'), { y: 70, duration: 0.8 }, 0.2)
    tl.from(q('.s5-l1-obj'), { y: -44, stagger: 0.06, duration: 0.5, ease: 'back.out(1.7)' }, 0.5)
    tl.from(q('.s5-l1-tag'), { opacity: 0, y: 8, stagger: 0.04, duration: 0.3 }, 0.8)
    tl.from(q('.s5-l2'), { y: 90, duration: 0.85 }, 1.0)
    tl.from(q('.s5-l2-obj'), { y: -44, stagger: 0.06, duration: 0.5, ease: 'back.out(1.7)' }, 1.3)
    tl.from(q('.s5-ext'), { y: 50, duration: 0.6 }, 1.5)
    tl.from(q('.s5-l2-tag'), { opacity: 0, y: 8, stagger: 0.05, duration: 0.3 }, 1.6)
    tl.from(q('.s5-l3'), { y: 110, duration: 0.9 }, 1.9)
    tl.from(q('.s5-barrier'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.5, ease: 'back.out(1.6)' }, 2.4)
    tl.from(q('.s5-l3-obj'), { y: -44, stagger: 0.08, duration: 0.5, ease: 'back.out(1.7)' }, 2.3)
    tl.from(q('.s5-l3-tag'), { opacity: 0, y: 8, stagger: 0.06, duration: 0.3 }, 2.6)
    tl.from(q('.s5-flows'), { opacity: 0, duration: 0.5 }, 2.8)

    // The recommendation crosses the boundary; only a person unlocks the order.
    const rec = q('.s5-rec')
    tl.to(rec, { opacity: 1, duration: 0.15 }, 3.4)
    tl.to(rec, { motionPath: { path: '#s5-rec' }, duration: 1.0, ease: 'power1.inOut' }, 3.4)
    tl.to(rec, { motionPath: { path: '#s5-rec-in' }, duration: 0.5, ease: 'power1.inOut' }, 4.4)
    tl.to(rec, { opacity: 0, duration: 0.15 }, 4.85)
    tl.from(q('.s5-card'), { scale: 0.4, transformOrigin: '50% 100%', duration: 0.45, ease: 'back.out(2)' }, 4.8)
    tl.fromTo(q('.s5-approved'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 5.5)
    tl.from(q('.s5-press'), { y: -6, duration: 0.2, yoyo: true, repeat: 1 }, 5.3)
    tl.to(q('.s5-lock .lock-shackle'), { y: -7, duration: 0.3, ease: 'back.out(3)' }, 5.8)
    tl.fromTo(q('.s5-lock'), { y: 0, opacity: 1 }, { y: -26, opacity: 0, duration: 0.5 }, 6.15)
    tl.from(q('.s5-po'), { x: -36, y: 20, duration: 0.6, ease: 'power3.out' }, 6.0)
    tl.from(q('.s5-po-tag'), { opacity: 0, y: 8, duration: 0.3 }, 6.3)
    tl.from(q('.audit-row'), { opacity: 0, x: -6, stagger: 0.18, duration: 0.25 }, 6.2)
    tl.from(q('.s5-loop'), { opacity: 0, duration: 0.4 }, 6.8)
  }

  const l1 = (sx: number, sy: number, z = 0) => sp(L1.c, ...ws(sx, sy), z)
  const l2 = (sx: number, sy: number, z = 0) => sp(L2.c, ...ws(sx, sy), z)
  const l3 = (sx: number, sy: number, z = 0) => sp(L3.c, ...ws(sx, sy), z)

  return (
    <Slide index={4} build={build} className="s5" label="Section 5: intelligence without unrestricted authority">
      <Head n="05" kicker="Intelligence & authority" lines={['AI understands.', 'Code verifies.', 'Humans decide.']} lineClass={['is-l1', 'is-l2', 'is-l3']}
        desc="Superlinked powers the intelligence layer. BidTrust verifies evidence, enforces procurement rules and performs exact financial calculations, while humans retain final approval authority."
        keys={[{ tone: 'coral', label: 'AI inference', at: 0.5 }, { tone: 'blue', label: 'Deterministic processing', at: 1.3 }, { tone: 'violet', label: 'Agent orchestration', at: 1.35 }, { tone: 'mint', label: 'Verified output', at: 5.5 }, { tone: 'amber', label: 'Human authority', at: 1.9 }]} />
      <Art w={W} h={H} crop={[28, 704]} top gridOrigin={[800, 420]} label="Three levels. Layer 1, Superlinked intelligence: LightOnOCR, Qwen 27B, BGE-M3, Qwen Reranker, DeepSeek, Whisper and Qwen Guard. Layer 2, BidTrust engineering: four agents in parallel with selective re-evaluation, deterministic financial calculations, verified citations, policy enforcement and supplier ranking, with Groq as primary tender reasoning provider and Superlinked fallback, and Deepgram for live audio streaming. Layer 3, human authority, behind an authorization barrier: final recommendation, explicit human approval, a simulated purchase order and an audit trail."
        html={<>
          <div className="s5-proofs" style={{ '--x': 40, '--y': 58 } as CSSProperties}>
            <div className="s5-proof" aria-label="Controlled prototype results">
          {proof.map((p) => <div key={p.label} className="m-proof">{p.from && <><b className="is-from">{p.from}</b><ArrowRight className="m-proof-arrow" aria-label="to" /></>}<b>{p.value}</b><span>{p.label}</span></div>)}
          <span className="m-proof-note">Controlled prototype results</span>
        </div>
          </div>
          <Tag className="s5-l1-tag" x={L1.c.x - 10} y={L1.c.y + 220} tone="coral" size={1.1} dot sub="AI understands">Layer 1 · Superlinked intelligence</Tag>
          {intelligence.map((m, i) => {
            const [sx, sy] = L1_POS[i]
            const p = l1(sx, sy, PH)
            const above = sy < 0
            return <Tag key={m.id} className="s5-l1-tag" x={p.x} y={above ? p.y - (i % 2 ? 126 : 74) : p.y + (i % 2 ? 98 : 44)} tone="paper" sub={m.role} size={0.9}>{m.name}</Tag>
          })}

          <Tag className="s5-l2-tag" x={L2.c.x + 196} y={L2.c.y + 196} align="left" tone="blue" size={1.1} dot sub="Code verifies">Layer 2 · BidTrust engineering</Tag>
          <Tag className="s5-l2-tag" x={l2(-30, -60, top(L2)).x} y={l2(-30, -60, top(L2)).y - 124} tone="ink" size={0.92}>4 agents · parallel</Tag>
          <Tag className="s5-l2-tag" x={l2(-30, -60, top(L2)).x} y={l2(-30, -60, top(L2)).y - 84} tone="violet" size={0.88} dot>selective re-evaluation</Tag>
          {CAPS.map((cp, i) => {
            const p = l2(-195 + i * 130, 52, top(L2))
            return <Tag key={cp.name} className="s5-l2-tag" x={p.x + (i === 0 ? -26 : i === 1 ? 16 : 0)} y={p.y + (i % 2 ? 80 : 40)} tone="paper" sub={cp.sub} size={0.9}>{cp.name}</Tag>
          })}
          <Tag className="s5-l2-tag" x={EXT.x + 76} y={EXT.y - 10} align="left" tone="paper" size={0.88} sub="primary tender reasoning · Superlinked fallback">Groq</Tag>
          <Tag className="s5-l2-tag" x={EXT.x + 76} y={EXT.y + 60} align="left" tone="paper" size={0.88} sub="live audio streaming">Deepgram</Tag>

          <Tag className="s5-l3-tag" x={L3.c.x + 10} y={L3.c.y + 70} tone="amber" size={1.1} dot sub="Humans decide">Layer 3 · Human authority</Tag>
          <Tag className="s5-l3-tag" x={l3(-95, -25, top(L3)).x - 6} y={l3(-95, -25, top(L3)).y - 116} tone="paper" size={0.88}>final recommendation</Tag>
          <Tag className="s5-l3-tag" x={l3(5, 10, top(L3)).x - 12} y={l3(5, 10, top(L3)).y + 60} tone="amber" size={0.88} dot>explicit approval</Tag>
          <Tag className="s5-po-tag" x={l3(110, -5, top(L3)).x + 12} y={l3(110, -5, top(L3)).y + 42} tone="mint" size={0.88} dot>simulated PO</Tag>
          <Tag className="s5-l3-tag" x={l3(95, -40, top(L3)).x + 12} y={l3(95, -40, top(L3)).y - 92} tone="paper" size={0.88}>audit trail</Tag>
          <Tag className="s5-l3-tag" x={slot.x - 38} y={slot.y - 104} tone="red" size={0.84}>no automatic authorisation</Tag>
        </>}
        deco={<>
          <Glow x={L1.c.x} y={L1.c.y} rx={360} color={palette.coral} opacity={0.15} />
          <Glow x={L2.c.x} y={L2.c.y - 20} rx={340} color={palette.blue} opacity={0.17} />
          <Glow x={L3.c.x} y={L3.c.y - 50} rx={280} color={palette.amber} opacity={0.24} breathe />
          {/* authority rises from understanding to decision */}
          <Trail d={`M120 300 C 300 170, 620 180, 760 150 S 1100 60, 1250 70`} color={palette.amber} opacity={0.55} arrow slow />
          <Mark x={40} y={300} code="L1" />
          <Mark x={600} y={150} code="L2" />
          <Mark x={1160} y={46} code="L3" />
          <Mark x={1566} y={640} />
        </>}>

        {/* Layer 1 */}
        <g transform={`translate(${L1.c.x} ${L1.c.y})`}>
          <g className="s5-l1"><Terrace L={L1} t="#F7E4DC" rim="coral" /></g>
          {intelligence.map((m, i) => {
            const [x, y] = ws(...L1_POS[i])
            return <At key={m.id} c={O} x={x} y={y} z={PH} className="s5-l1-obj"><Module glyph={GLYPH[m.id]} t={i % 2 ? '#F79A84' : 'coral'} s={50} h={28} /></At>
          })}
        </g>

        {/* External providers pad */}
        <g transform={`translate(${EXT.x} ${EXT.y})`}>
          <g className="s5-ext">
            <Shadow x={-62} y={-50} w={124} d={100} spread={8} round />
            <Plate x={-62} y={-50} w={124} d={100} h={8} r={16} t="neutral" />
            <At c={O} x={-28} y={0} z={8}><Module glyph="braces" t="ink" s={40} h={24} base={false} /></At>
            <At c={O} x={30} y={0} z={8}><Module glyph="wave" t="ink" s={40} h={24} base={false} /></At>
          </g>
        </g>

        {/* Layer 2 */}
        <g transform={`translate(${L2.c.x} ${L2.c.y})`}>
          <g className="s5-l2"><Terrace L={L2} t="#DCE5FB" rim="blue" /></g>
          {AGENTS.map((a, i) => {
            const [x, y] = ws(-165 + i * 110, -60)
            return <At key={a.role} c={O} x={x} y={y} z={top(L2) - 8} s={0.52} className="s5-l2-obj"><AgentPad /><Workstation role={a.role} status={a.status} /></At>
          })}
          {CAPS.map((cp, i) => {
            const [x, y] = ws(-195 + i * 130, 52)
            return <At key={cp.name} c={O} x={x} y={y} z={top(L2)} className="s5-l2-obj"><Module glyph={cp.glyph} t={cp.t} s={44} h={24} /></At>
          })}
        </g>

        {/* Layer 3 */}
        <g transform={`translate(${L3.c.x} ${L3.c.y})`}>
          <g className="s5-l3"><Terrace L={L3} t="#FBEFD2" rim="amber" /></g>
          <At c={O} x={-104} y={0} z={top(L3)}><g className="s5-barrier"><Barrier d={200} h={58} /></g></At>
          {/* recommendation card */}
          <At c={O} x={ws(-95, -25)[0]} y={ws(-95, -25)[1]} z={top(L3)}>
            <g className="s5-card">
              <Prism x={-14} y={-4} w={28} d={8} h={4} t="ink" sw={1.3} />
              <g transform="translate(-22 -64)">
                <rect x={3} y={3} width={44} height={56} rx={4} fill={INK} />
                <rect width={44} height={56} rx={4} fill="#fff" stroke={INK} strokeWidth={1.8} />
                <rect x={6} y={6} width={22} height={6} rx={2} fill={palette.mint} />
                {[18, 25, 32].map((y) => <rect key={y} x={6} y={y} width={30} height={3} rx={1.5} fill={INK} opacity={0.4} />)}
                <rect x={6} y={42} width={32} height={8} rx={2} fill={palette.amber} stroke={INK} strokeWidth={1} />
              </g>
            </g>
          </At>
          <At c={O} x={ws(5, 10)[0]} y={ws(5, 10)[1]} z={top(L3) - 8} s={0.62} className="s5-l3-obj">
            <g className="s5-press"><ApprovalConsole /></g>
            <g className="s5-approved" opacity={1}><ApprovalConsole approved /></g>
          </At>
          <At c={O} x={ws(-40, 50)[0]} y={ws(-40, 50)[1]} z={top(L3)} className="s5-l3-obj"><Person shirt={palette.amber} skin={2} pose="point" facing="right" /></At>
          <At c={O} x={ws(110, -5)[0]} y={ws(110, -5)[1]} z={top(L3)}><g className="s5-po"><SimPO /></g></At>
          <At c={O} x={ws(110, -5)[0]} y={ws(110, -5)[1]} z={top(L3) + 40}><g className="s5-lock" opacity={0}><Padlock s={1.1} /></g></At>
          <At c={O} x={ws(95, -40)[0]} y={ws(95, -40)[1]} z={top(L3)} className="s5-l3-obj"><AuditLog /></At>
        </g>

        <At c={sp(L3.c, ...ws(5, 10), top(L3))}><Rings x={0} y={0} r={70} color={palette.amber} opacity={0.6} /></At>
        {/* evidence is checked at the boundary before anything reaches a person */}
        <At c={slot}><Rings x={0} y={0} r={30} color={palette.mint} opacity={0.8} /></At>
        {/* audit events rising from the trail */}
        {[0, 1, 2, 3].map((k) => { const p = sp(L3.c, ...ws(95, -40), top(L3) + 76); return <g key={k} transform={`translate(${p.x - 12 + k * 8} ${p.y})`}><g className="m-rise ambient-css" style={{ animationDelay: `${k * 0.9}s` }}><rect x={-6} y={-3} width={12} height={6} rx={3} fill={palette.mint} stroke={INK} strokeWidth={1} /></g></g> })}
        <g className="s5-loop"><Packet path={REC} kind="record" color="#FBE7BC" dur={3} delay={0.5} /></g>
        {/* connections */}
        <g className="s5-flows">
          <Flow d={EVID} state="active" color={palette.coral} width={2.2} />
          <Flow d={EXT_D} state="active" color={INK} width={1.8} />
          <Flow d={REC} state="active" color={palette.amber} width={2.2} />
          <path id="s5-rec" d={REC} fill="none" stroke="none" />
          <path id="s5-rec-in" d={REC_IN} fill="none" stroke="none" />
        </g>
        <Packet path={EVID} kind="evidence" dur={2.2} />
        <Packet path={EVID} kind="vector" dur={2.2} delay={1.1} />
        <Packet path={EXT_D} kind="text" dur={2.4} delay={0.4} />
        <g className="s5-rec" opacity={0}><g transform="scale(1.4)"><Token kind="record" color="#FBE7BC" /></g></g>
      </Art>
    </Slide>
  )
}
