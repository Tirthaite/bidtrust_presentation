import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, Expand, ModeText, Segmented } from '../components/ui'
import { IsoScene, Plate, Shadow, Flow, Pill, Workstation, SupervisorTower, SuperlinkedEngine, ApprovalConsole, ComplianceGate, ENGINE_PORTS, P, palette, curveD, type Role } from '../components/isometric'
import { agents, simTasks, SIM_HANDOFF, supervisor, type SimTask } from '../data/agents'
import { cycleTarget } from '../data/business'
import { useStore } from '../state/store'

const O = { x: 560, y: 300 }
const at = (wx: number, wy: number, wz = 0) => {
  const [a, b] = P(wx, wy, wz)
  return { x: a + O.x, y: b + O.y }
}
/** Chapter 02 line positions, reused so the stations visibly re-arrange. */
const line = (i: number) => ({ x: 120 + i * 130, y: 150 + i * 75 })

const AGENT_POS: Record<string, [number, number]> = {
  validation: [-175, -175],
  rfi: [175, -175],
  technical: [-175, 175],
  financial: [175, 175],
}
const SUP = at(0, 0, 16)
const ENG = at(-150, 420, 0)
const REC = at(420, -60, 0)
const GATE = at(470, 150, 0)
const ENG_OUT = { x: ENG.x + ENGINE_PORTS.out.x * 0.72, y: ENG.y + ENGINE_PORTS.out.y * 0.72 }
const agentAt = (id: string) => at(...AGENT_POS[id], 16)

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
    // 2. Superlinked engine becomes the shared infrastructure
    tl.from(q('.sie-platform'), { y: 60, filter: 'saturate(0)', duration: 0.9, ease: 'power2.out' }, 1.5)
    tl.from(q('.sie-label, .shared-link'), { opacity: 0, stagger: 0.06, duration: 0.4 }, 2.0)
    // 3. supervisor connects
    tl.from(q('.sup-link'), { opacity: 0, stagger: 0.08, duration: 0.4 }, 2.3)
    // 4. concurrent activation
    tl.from(q('.ag-state'), { opacity: 0, y: 6, duration: 0.3 }, 3.0)
    // 5. converge, negotiation feedback, human approval
    tl.from(q('.conv-link'), { opacity: 0, duration: 0.5 }, 3.6)
    tl.from(q('.rec'), { y: 30, filter: 'saturate(0)', duration: 0.6, ease: 'power3.out' }, 4.0)
    tl.from(q('.neg-loop'), { opacity: 0, duration: 0.4 }, 4.3)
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
            <IsoScene w={1100} h={680} gridOrigin={[O.x, O.y]} camera="ch3" label="Departmental stations re-arrange into four agent workstations around a supervisor, all drawing on the Superlinked SIE engine, converging on a recommendation behind a human approval console">
              <g className="ghost-line" opacity={0}>
                {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={line(i).x} cy={line(i).y} r={4} fill={palette.neutral} />)}
              </g>
              {/* shared floor */}
              <g transform={`translate(${O.x} ${O.y})`} data-focus="ch3-floor">
                <Shadow x={-280} y={-280} w={560} d={560} spread={14} round />
                <Plate x={-280} y={-280} w={560} d={560} h={12} r={36} t="#E7EDFB" />
              </g>

              {/* shared evidence conduits from the engine */}
              {agents.map((a) => {
                const p = agentAt(a.id)
                return <g key={a.id} className="shared-link"><Flow d={curveD(ENG_OUT, { x: p.x - 30, y: p.y + 34 }, 0.4)} state="reused" color={palette.coral} arrow="end" /></g>
              })}
              {/* supervisor ↔ agents */}
              {agents.map((a) => {
                const p = agentAt(a.id)
                return <g key={a.id} className="sup-link"><Flow d={`M${SUP.x} ${SUP.y - 10} L${p.x} ${p.y - 6}`} state="active" color={palette.blue} arrow="both" /></g>
              })}
              {/* converge to recommendation */}
              <g className="conv-link">
                <Flow d={curveD({ x: agentAt('rfi').x + 50, y: agentAt('rfi').y + 10 }, { x: REC.x - 50, y: REC.y - 10 }, 0.5)} state="done" />
                <Flow d={curveD({ x: agentAt('financial').x + 50, y: agentAt('financial').y }, { x: REC.x - 40, y: REC.y + 14 }, 0.5)} state="done" />
                <Flow d={`M${REC.x + 10} ${REC.y + 40} C${REC.x + 20} ${REC.y + 90}, ${GATE.x} ${GATE.y - 90}, ${GATE.x} ${GATE.y - 50}`} state="done" />
              </g>
              <g className="neg-loop">
                <Flow d={`M${REC.x - 10} ${REC.y + 46} C${REC.x - 40} ${REC.y + 140}, ${agentAt('financial').x + 80} ${agentAt('financial').y + 80}, ${agentAt('financial').x + 40} ${agentAt('financial').y + 40}`} state="feedback" />
                <Pill x={REC.x - 70} y={REC.y + 120} text="negotiation feedback" tone="blue" size={10} />
              </g>

              {/* Superlinked engine */}
              <g transform={`translate(${ENG.x} ${ENG.y})`} data-focus="ch3-sie">
                <g className="sie-platform hot" role="button" tabIndex={0} aria-label="Superlinked SIE shared intelligence layer" data-cue="ch3-sie" onClick={openSie} onKeyDown={(e) => e.key === 'Enter' && openSie()}>
                  <g transform="scale(0.72)"><SuperlinkedEngine state="retrieve" /></g>
                </g>
              </g>
              <g className="sie-label"><Pill x={ENG.x - 10} y={ENG.y + 112} text="Superlinked SIE · shared evidence" tone="coral" bold /></g>

              <g data-focus="ch3-agents">
              {agents.map((a) => {
                const p = agentAt(a.id)
                return (
                  <g key={a.id} transform={`translate(${p.x} ${p.y})`} data-focus={`ch3-agent-${a.id}`}>
                    <g className={`ag-${a.id} hot`} role="button" tabIndex={0} aria-label={a.name} data-cue={`ch3-agent-${a.id}`} onClick={() => openAgent(a.id)} onKeyDown={(e) => e.key === 'Enter' && openAgent(a.id)}>
                      <g className="tint" transform="scale(0.86)"><Workstation role={a.id as Role} status="running" /></g>
                      <Pill x={0} y={64} text={a.short} tone="blue" size={10.5} bold />
                      <g className="ag-state"><Pill x={0} y={-104} text="running" tone="paper" dot size={10} /></g>
                    </g>
                  </g>
                )
              })}

              <g transform={`translate(${SUP.x} ${SUP.y})`} data-focus="ch3-supervisor">
                <g className="sup hot" role="button" tabIndex={0} aria-label="Procurement Supervisor" data-cue="ch3-supervisor" onClick={openSupervisor} onKeyDown={(e) => e.key === 'Enter' && openSupervisor()}>
                  <g className="tint"><SupervisorTower /></g>
                  <Pill x={0} y={58} text="Supervisor" tone="ink" size={10.5} bold />
                </g>
              </g>
              </g>

              <g transform={`translate(${REC.x} ${REC.y})`} data-focus="ch3-rec">
                <g className="rec"><g transform="scale(0.8)"><ComplianceGate state="pass" /></g></g>
                <g className="rec-label"><Pill x={0} y={-82} text="policy check → recommendation" tone="mint" size={10} /></g>
              </g>
              <g transform={`translate(${GATE.x} ${GATE.y})`} data-focus="ch3-gate">
                <g className="gate"><g transform="scale(0.8)"><ApprovalConsole /></g></g>
                <g className="gate-label"><Pill x={0} y={62} text="human approval" tone="amber" dot size={10.5} /></g>
              </g>
            </IsoScene>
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
