import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, Expand, ModeText, Segmented } from '../components/ui'
import { AgentStation, Box, Cylinder, Gate, IsoDefs, IsoPath, P, Receipt, Shadow, palette, topPlane } from '../iso/iso'
import { agents, simTasks, SIM_HANDOFF, supervisor, type SimTask } from '../data/agents'
import { cycleTarget } from '../data/business'
import { useStore } from '../state/store'

const O = { x: 520, y: 330 }
const at = (wx: number, wy: number, wz = 0) => {
  const [a, b] = P(wx, wy, wz)
  return { x: a + O.x, y: b + O.y }
}
/** Chapter 02 line positions, reused so the stations visibly re-arrange. */
const line = (i: number) => ({ x: 150 + i * 130 - 40, y: 150 + i * 75 - 20 })

const AGENT_POS: Record<string, [number, number]> = {
  validation: [-175, -175],
  rfi: [175, -175],
  technical: [-175, 175],
  financial: [175, 175],
}
const SUP = at(0, 0, 16)
const REC = at(330, -150, 0)
const GATE = at(470, 60, 0)

const summaries: Record<string, string> = {
  validation: 'Identity, documents and mandatory qualifications.',
  rfi: 'Eligibility, missing requirements, clarifications.',
  technical: 'Specifications against tender requirements.',
  financial: 'Prices, quantities, GST and budget fit.',
}

export function Ch03Agents() {
  const { inspect } = useStore()

  const openAgent = (id: string) => {
    const a = agents.find((x) => x.id === id)!
    inspect({
      kicker: 'Specialized agent',
      title: a.name,
      tone: palette.blue,
      body: summaries[id],
      engineering: 'Receives the shared procurement context (structured quotations and retrieved tender evidence from the Superlinked SIE pipeline). Runs when its dependencies are met; reports results and exceptions to the Procurement Supervisor.',
      list: a.responsibilities,
    })
  }
  const openSupervisor = () =>
    inspect({
      kicker: 'Orchestration',
      title: supervisor.name,
      tone: palette.blue,
      body: 'Allocates tasks, waits for mandatory dependencies, combines results and prepares one recommendation for human approval.',
      engineering: 'Flask-based orchestration controller. Tracks task state in MongoDB, enforces dependency order, aggregates agent outputs, applies procurement policy holds, ranks suppliers, feeds negotiation results back into evaluation, and emits the recommendation object.',
      list: supervisor.duties,
    })
  const openSie = () =>
    inspect({
      kicker: 'Shared intelligence layer',
      title: 'Superlinked SIE',
      tone: palette.coral,
      body: 'Turns every supplier input into structured information and finds the relevant evidence, so each agent works from the same facts.',
      engineering: 'Serverless inference for LightOnOCR, Whisper Large V3 Turbo, Qwen, BGE-M3, Qwen3 Reranker and Qwen3Guard. Agents consume its structured outputs and retrieved evidence. Application calculations (GST, totals, budget) and approvals are BidTrust logic, not Superlinked.',
    })

  const build: Build = (tl, q) => {
    tl.from(q('.ch3-copy > *'), { opacity: 0, y: 16, stagger: 0.08, duration: 0.4 }, 0)
    // 1. stations separate from the line and re-arrange
    ;(['validation', 'rfi', 'technical', 'financial'] as const).forEach((id, i) => {
      const n = at(...AGENT_POS[id], 16)
      const l = line(i)
      tl.from(q(`.ag-${id}`), { x: l.x - n.x, y: l.y - n.y, duration: 1.2, ease: 'power3.inOut' }, 0.4 + i * 0.06)
      tl.from(q(`.ag-${id} .tint`), { filter: 'saturate(0)', duration: 1.0 }, 0.6 + i * 0.06)
    })
    const l4 = line(4)
    tl.from(q('.sup'), { x: l4.x - SUP.x, y: l4.y - SUP.y, duration: 1.2, ease: 'power3.inOut' }, 0.6)
    tl.from(q('.sup .tint'), { filter: 'saturate(0)', duration: 1.0 }, 0.8)
    const l5 = line(5)
    tl.from(q('.gate'), { x: l5.x - GATE.x, y: l5.y - GATE.y, duration: 1.2, ease: 'power3.inOut' }, 0.65)
    tl.from(q('.ghost-line'), { opacity: 0.6, duration: 0.5 }, 0.4)
    // 2. SIE platform rises beneath
    tl.from(q('.sie-platform'), { opacity: 0, y: 80, duration: 0.9, ease: 'power2.out' }, 1.5)
    tl.from(q('.sie-label'), { opacity: 0, duration: 0.4 }, 2.0)
    // 3. supervisor connects
    tl.from(q('.sup-link'), { strokeDashoffset: 260, duration: 0.6, stagger: 0.08, ease: 'none' }, 2.3)
    // 4. concurrent activation
    tl.from(q('.ag-pulse'), { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)' }, 3.0)
    tl.from(q('.ag-state'), { opacity: 0, y: 6, duration: 0.3 }, 3.1)
    // 5. converge
    tl.from(q('.conv-link'), { strokeDashoffset: 400, duration: 0.6, ease: 'none' }, 3.6)
    tl.from(q('.rec'), { opacity: 0, y: 40, duration: 0.6, ease: 'back.out(1.6)' }, 4.1)
    tl.from(q('.rec-label, .gate-label'), { opacity: 0, duration: 0.4 }, 4.4)
    tl.to({}, { duration: 0.5 })
  }

  const buildB: Build = (tl, q) => {
    tl.from(q('.sim, .proposition'), { opacity: 0, y: 30, stagger: 0.2, duration: 0.7 }, 0)
  }

  return (
    <>
      <Screen hold={0.8} build={build} className="ch3a" label="Chapter 03 multi-agent architecture">
        <div className="ch-layout two-col wide-scene">
          <div className="ch-copy ch3-copy">
            <ChapterHead n="03" kicker="The multi-agent procurement solution" title={<>Four specialized agents. <em>One coordinated procurement decision.</em></>} />
            <ModeText
              className="body"
              business="The departmental line breaks apart and re-forms around a supervisor. Independent evaluations run at the same time, on the same shared facts."
              engineering="Stations become agents with a shared context from the Superlinked SIE pipeline. The supervisor schedules tasks by dependency, so independent tasks run concurrently and mandatory ones still wait."
            />
            <ul className="agent-list">
              {agents.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => openAgent(a.id)}>
                    <span className="dot blue" />
                    <span><b>{a.name}</b><small>{summaries[a.id]}</small></span>
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={openSupervisor}>
                  <span className="dot ink" />
                  <span><b>Procurement Supervisor</b><small>Allocation, dependencies, policy, ranking, recommendation.</small></span>
                </button>
              </li>
            </ul>
          </div>

          <div className="scene">
            <svg viewBox="0 0 1100 680" role="img" aria-label="Departmental stations re-arrange into four agents around a supervisor on the Superlinked SIE platform, converging on a recommendation behind a human approval gate">
              <IsoDefs id="a" />
              <g className="ghost-line" opacity={0}>
                {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={line(i).x + 40} cy={line(i).y + 20} r={4} fill={palette.neutral} />)}
              </g>

              <g transform={`translate(${O.x} ${O.y})`}>
                <g className="sie-platform hot" role="button" tabIndex={0} aria-label="Superlinked SIE shared intelligence layer" onClick={openSie} onKeyDown={(e) => e.key === 'Enter' && openSie()}>
                  <Shadow x={-280} y={-280} w={560} d={560} spread={20} opacity={0.1} />
                  <Box x={-280} y={-280} w={560} d={560} h={16} t="coral" />
                  <g transform={topPlane(-280, -280, 16)} opacity={0.25}>
                    {Array.from({ length: 13 }, (_, i) => <line key={'a' + i} x1={i * 46} x2={i * 46} y1={0} y2={560} stroke="#fff" />)}
                    {Array.from({ length: 13 }, (_, i) => <line key={'b' + i} y1={i * 46} y2={i * 46} x1={0} x2={560} stroke="#fff" />)}
                  </g>
                </g>
                <g className="sie-label" transform={`translate(${P(280, 280, 0)[0]} ${P(280, 280, 0)[1] + 46})`}>
                  <text className="svg-label strong coral" x={0} y={0} textAnchor="middle">SUPERLINKED SIE · shared intelligence layer</text>
                </g>
                {Object.values(AGENT_POS).map(([x, y], i) => (
                  <IsoPath key={i} className="sup-link" points={[[0, 0, 16], [x, y, 16]]} stroke={palette.blue} strokeWidth={2.5} strokeDasharray="260" strokeDashoffset={0} />
                ))}
              </g>

              {agents.map((a) => {
                const p = at(...AGENT_POS[a.id], 16)
                return (
                  <g key={a.id} transform={`translate(${p.x} ${p.y})`}>
                    <g className={`ag-${a.id} hot`} role="button" tabIndex={0} aria-label={a.name} onClick={() => openAgent(a.id)} onKeyDown={(e) => e.key === 'Enter' && openAgent(a.id)}>
                      <ellipse className="ag-pulse" cx={0} cy={0} rx={70} ry={40} fill="none" stroke={palette.blue} strokeWidth={2} strokeDasharray="4 6" />
                      <g className="tint sat"><AgentStation label={a.short} /></g>
                      <g className="ag-state" transform="translate(0 -88)">
                        <rect x={-36} y={-11} width={72} height={20} rx={10} fill="#fff" stroke={palette.blue} />
                        <text x={0} y={3} textAnchor="middle" className="svg-label tiny">running</text>
                      </g>
                    </g>
                  </g>
                )
              })}

              <g transform={`translate(${SUP.x} ${SUP.y})`}>
                <g className="sup hot" role="button" tabIndex={0} aria-label="Procurement Supervisor" onClick={openSupervisor} onKeyDown={(e) => e.key === 'Enter' && openSupervisor()}>
                  <g className="tint sat">
                    <Shadow x={-44} y={-44} w={88} d={88} spread={6} />
                    <Box x={-44} y={-44} w={88} d={88} h={14} t="blue" />
                    <Box x={-28} y={-28} w={56} d={56} h={40} z={14} t="ink" />
                    <Cylinder r={16} h={20} z={54} t="blue" />
                  </g>
                  <text x={0} y={60} textAnchor="middle" className="svg-label strong">Supervisor</text>
                </g>
              </g>

              <path className="conv-link" d={`M ${at(175, -175, 16).x + 50} ${at(175, -175, 16).y} Q ${REC.x - 60} ${REC.y - 120} ${REC.x} ${REC.y - 20} M ${at(175, 175, 16).x + 50} ${at(175, 175, 16).y} Q ${REC.x - 40} ${REC.y + 60} ${REC.x} ${REC.y}`} fill="none" stroke={palette.mint} strokeWidth={2.5} strokeDasharray="400" strokeDashoffset={0} />
              <g transform={`translate(${REC.x} ${REC.y})`}>
                <g className="rec"><Shadow w={50} d={78} spread={5} /><Receipt t="mint" /></g>
                <text className="svg-label strong rec-label" x={-10} y={-70}>Recommendation</text>
              </g>
              <g transform={`translate(${GATE.x} ${GATE.y})`}>
                <g className="gate"><Gate barTone="amber" /></g>
                <text className="svg-label strong gate-label" x={-40} y={40}>Human approval</text>
              </g>
            </svg>
          </div>
        </div>
      </Screen>

      <Screen width={1.05} build={buildB} className="ch3b" label="Chapter 03 simulator and proposition">
        <div className="ch-layout sim-layout">
          <ParallelSimulator />
          <div className="proposition">
            <div className="kicker"><span className="kicker-n">03</span><span>Business proposition</span></div>
            <div className="prop-big">
              <span className="prop-from">{cycleTarget.from}</span>
              <span className="prop-arrow" aria-hidden><ArrowRight size={40} /></span>
              <span className="prop-to">{cycleTarget.to}</span>
            </div>
            <p className="body">Projected enterprise post-quotation evaluation target, not a measured production outcome.</p>
            <EvidenceTag id="cycle-target" />
            <Expand summary="What the target depends on">
              <ul className="plain">
                <li>Availability of supplier documents</li>
                <li>Supplier response times</li>
                <li>Mandatory evaluation dependencies</li>
                <li>Exception handling</li>
                <li>Human approval</li>
              </ul>
              <p className="small muted">Legally required sequencing and bidding periods are not bypassed.</p>
            </Expand>
          </div>
        </div>
      </Screen>
    </>
  )
}

/* ── Parallel execution simulator ─────────────────────────────────────── */

type Sched = { task: SimTask; start: number; end: number; waitFrom?: number }[]

function schedule(mode: 'traditional' | 'agents'): Sched {
  if (mode === 'traditional') {
    let t = 0
    return simTasks.map((task, i) => {
      const waitFrom = i > 0 ? t : undefined
      if (i > 0) t += SIM_HANDOFF
      const s = { task, start: t, end: t + task.duration, waitFrom }
      t += task.duration
      return s
    })
  }
  const done: Record<string, number> = {}
  return simTasks.map((task) => {
    const start = Math.max(0, ...task.deps.map((d) => done[d]))
    done[task.id] = start + task.duration
    return { task, start, end: start + task.duration }
  })
}

const LANES: { id: SimTask['lane']; label: string }[] = [
  { id: 'supervisor', label: 'Supervisor' },
  { id: 'validation', label: 'Validation' },
  { id: 'rfi', label: 'RFI' },
  { id: 'technical', label: 'Technical' },
  { id: 'financial', label: 'Financial' },
]

function ParallelSimulator() {
  const [mode, setMode] = useState<'traditional' | 'agents'>('agents')
  const trad = useMemo(() => schedule('traditional'), [])
  const sched = useMemo(() => schedule(mode), [mode])
  const max = trad[trad.length - 1].end
  const total = sched[sched.length - 1].end
  const pct = (v: number) => `${(v / max) * 100}%`

  return (
    <div className="sim">
      <div className="sim-head">
        <div>
          <h3 className="subhead">Parallel execution simulator</h3>
          <p className="small muted">Conceptual illustration with illustrative time units. Not derived from execution traces.</p>
        </div>
        <Segmented label="Workflow" value={mode} onChange={setMode} options={[{ value: 'traditional', label: 'Traditional workflow' }, { value: 'agents', label: 'Multi-agent workflow' }]} />
      </div>
      <div className="gantt" data-mode={mode}>
        {LANES.map((lane) => (
          <div className="g-lane" key={lane.id}>
            <span className="g-name">{lane.label}</span>
            <div className="g-track">
              {sched.filter((s) => s.task.lane === lane.id).map((s) => (
                <span key={s.task.id}>
                  {s.waitFrom !== undefined && <i className="g-wait" style={{ left: pct(s.waitFrom), width: pct(s.start - s.waitFrom) }} title="Handoff wait" />}
                  <i className={`g-bar ${s.task.deps.length > 1 ? 'dep' : ''}`} style={{ left: pct(s.start), width: pct(s.task.duration) }}>
                    <em>{s.task.label}</em>
                  </i>
                </span>
              ))}
            </div>
          </div>
        ))}
        <div className="g-finish" style={{ left: `calc(var(--g-name) + (100% - var(--g-name)) * ${total / max})` }}>
          <span className="mono">{total} units</span>
        </div>
      </div>
      <div className="sim-foot small">
        <span><i className="sw blue" /> Task</span>
        <span><i className="sw wait" /> Handoff wait</span>
        <span><i className="sw dep" /> Waits on mandatory dependencies</span>
        <EvidenceTag id="sim" label="Conceptual illustration" />
      </div>
      <p className="small muted">Negotiation still waits for financial evaluation and supplier validation. The recommendation still waits for every evaluation. Concurrency removes idle handoffs, not required checks.</p>
    </div>
  )
}
