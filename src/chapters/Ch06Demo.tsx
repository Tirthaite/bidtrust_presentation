import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Check, Copy, RotateCcw, Play, ShieldCheck } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, inr } from '../components/ui'
import { JsonView } from '../components/JsonView'
import { AgentStation, Box, Engine, Gate, IsoDefs, P, Receipt, Shadow, Stack, palette } from '../iso/iso'
import { agents } from '../data/agents'
import { buildScenarioJson, scenario, type ScenarioSupplier } from '../data/demo'
import { useStore } from '../state/store'
import { nav } from '../state/nav'

const STAGES = [
  { n: '01', t: 'Tender & quotations', c: 'A 60-page synthetic tender and three supplier quotations enter the Superlinked intelligence layer for ingestion and extraction.' },
  { n: '02', t: 'Agent execution', c: 'Four agents receive the shared procurement context and run their evaluations. Conceptual replay, not execution logs.' },
  { n: '03', t: 'Supplier comparison', c: 'Narmada is the cheapest quotation but is held: mandatory procurement requirements were not satisfied.' },
  { n: '04', t: 'Negotiation', c: 'Konkan revises its quotation from ₹14,750 to ₹12,744 after negotiation.' },
  { n: '05', t: 'Clarification', c: 'An ambiguous product size is detected. The RFI Agent asks the supplier instead of guessing.' },
  { n: '06', t: 'Human authorization', c: 'Deccan is recommended. Nothing is committed until a person approves.' },
  { n: '07', t: 'Structured output', c: 'The decision is available as structured JSON for audit and downstream systems.' },
]

const SUP_POS: Record<string, { x: number; y: number }> = {
  Narmada: { x: 100, y: 120 },
  Konkan: { x: 200, y: 185 },
  Deccan: { x: 300, y: 250 },
}
const TENDER = { x: 130, y: 430 }
const ENG = { x: 500, y: 400 }
const AG: Record<string, { x: number; y: number }> = {
  validation: { x: 720, y: 170 },
  rfi: { x: 850, y: 245 },
  technical: { x: 720, y: 320 },
  financial: { x: 850, y: 395 },
}
const GATE = { x: 1070, y: 330 }
const APPROVE = { x: 1300, y: 400 }
const TOK_END: Record<string, { x: number; y: number }> = {
  Narmada: { x: 1000, y: 230 },
  Konkan: { x: 1160, y: 330 },
  Deccan: { x: 1180, y: 430 },
}
const TOK_START = { x: 960, y: 330 }

const statusTone = { held: palette.red, eligible: palette.mint, recommended: palette.mint } as const
const statusLabel = { held: 'HELD', eligible: 'ELIGIBLE', recommended: 'RECOMMENDED' } as const

export function Ch06Demo() {
  const [stage, setStage] = useState(0)
  const last = useRef(0)
  const onProgress = (p: number) => {
    const s = Math.max(0, Math.min(6, Math.floor(p * 7.2)))
    if (s !== last.current) { last.current = s; setStage(s) }
  }

  const build: Build = (tl, q) => {
    tl.from(q('.d-head > *'), { opacity: 0, y: 14, stagger: 0.08, duration: 0.4 }, 0)
    // 01 ingestion
    tl.from(q('.d-tender, .d-sup'), { opacity: 0, y: -40, stagger: 0.1, duration: 0.5, ease: 'back.out(1.4)' }, 0.1)
    ;['Narmada', 'Konkan', 'Deccan', 'tender'].forEach((k, i) => {
      const from = k === 'tender' ? TENDER : SUP_POS[k]
      const chip = q(`.dc-${k}`)
      tl.fromTo(chip, { x: 0, y: 0, opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.6 + i * 0.1)
        .to(chip, { x: ENG.x - from.x, y: ENG.y - 80 - from.y, duration: 0.7, ease: 'power1.inOut' }, 0.7 + i * 0.1)
        .to(chip, { opacity: 0, duration: 0.1 }, 1.4 + i * 0.1)
    })
    tl.from(q('.d-engine'), { opacity: 0.4, filter: 'saturate(0)', duration: 0.4 }, 1.0)
    // 02 agents
    agents.forEach((a, i) => {
      const chip = q(`.dco-${a.id}`)
      tl.fromTo(chip, { x: 0, y: 0, opacity: 0 }, { opacity: 1, duration: 0.1 }, 1.8 + i * 0.08)
        .to(chip, { x: AG[a.id].x - ENG.x, y: AG[a.id].y - 20 - (ENG.y - 80), duration: 0.6 }, 1.85 + i * 0.08)
        .to(chip, { opacity: 0, duration: 0.1 }, 2.45 + i * 0.08)
      tl.from(q(`.d-ag-${a.id}`), { opacity: 0.35, filter: 'saturate(0)', duration: 0.3 }, 2.3 + i * 0.08)
      tl.fromTo(q(`.st-pending-${a.id}`), { opacity: 1 }, { opacity: 0, duration: 0.2 }, 2.4)
      tl.fromTo(q(`.st-processing-${a.id}`), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 2.4)
      tl.to(q(`.st-processing-${a.id}`), { opacity: 0, duration: 0.2 }, 2.9 + i * 0.15)
      tl.from(q(`.st-final-${a.id}`), { opacity: 0, duration: 0.2 }, 2.9 + i * 0.15)
    })
    // 03 comparison at compliance gate
    tl.from(q('.d-gate'), { opacity: 0.3, duration: 0.4 }, 3.4)
    ;(['Narmada', 'Konkan', 'Deccan'] as const).forEach((n, i) => {
      const end = TOK_END[n]
      tl.from(q(`.tok-${n}`), { x: TOK_START.x - end.x, y: TOK_START.y - end.y, opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 3.6 + i * 0.15)
    })
    tl.from(q('.tok-status'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.3, ease: 'back.out(2)' }, 4.3)
    // 04 negotiation
    tl.from(q('.d-neg'), { opacity: 0, y: 20, duration: 0.4 }, 4.8)
    tl.fromTo(q('.neg-old'), { opacity: 1 }, { opacity: 0.35, duration: 0.3 }, 5.2)
    tl.from(q('.neg-new'), { opacity: 0, x: -10, duration: 0.3 }, 5.3)
    // 05 clarification
    tl.from(q('.d-clar'), { opacity: 0, y: 20, duration: 0.4 }, 5.7)
    // 06 approval
    tl.from(q('.d-approve'), { opacity: 0.3, filter: 'saturate(0)', duration: 0.4 }, 6.4)
    tl.from(q('.d-approve-lbl'), { opacity: 0, duration: 0.3 }, 6.6)
    // 07 output
    tl.from(q('.d-json'), { opacity: 0, y: 20, duration: 0.4 }, 7.0)
    tl.to({}, { duration: 0.4 })
  }

  return (
    <>
      <Screen hold={1.2} build={build} onProgress={onProgress} className="ch6a" label="Chapter 06 procurement walkthrough">
        <div className="ch-layout demo-layout">
          <div className="d-head">
            <ChapterHead n="06" kicker="Experience a procurement decision" title={<>Don't just see the architecture. <em>Experience the decision.</em></>} />
            <div className="d-meta"><EvidenceTag id="scenario" /></div>
          </div>
          <ol className="stages" aria-label="Walkthrough stages">
            {STAGES.map((s, i) => (
              <li key={s.n} className={i === stage ? 'on' : i < stage ? 'done' : ''} aria-current={i === stage ? 'step' : undefined}>
                <span className="mono">{s.n}</span>{s.t}
              </li>
            ))}
          </ol>
          <p className="stage-caption" aria-live="polite">{STAGES[stage].c}</p>

          <div className="scene demo-scene">
            <svg viewBox="0 0 1420 560" role="img" aria-label="Walkthrough: tender and three supplier quotations enter Superlinked SIE, four agents evaluate, Narmada is held at the compliance gate, Konkan is negotiated, a clarification is requested, and Deccan waits at the human approval gate">
              <IsoDefs id="d" />
              {/* links */}
              <g fill="none" strokeDasharray="3 6" stroke={palette.slate} strokeOpacity={0.3}>
                {[...Object.values(SUP_POS), TENDER].map((p, i) => <path key={i} d={`M ${p.x + 20} ${p.y + 30} Q ${ENG.x - 140} ${p.y + 30} ${ENG.x - 60} ${ENG.y - 80}`} />)}
                {Object.values(AG).map((p, i) => <path key={'a' + i} d={`M ${ENG.x + 60} ${ENG.y - 80} Q ${p.x - 80} ${p.y} ${p.x - 40} ${p.y - 20}`} stroke={palette.blue} />)}
                {Object.values(AG).map((p, i) => <path key={'g' + i} d={`M ${p.x + 50} ${p.y} Q ${TOK_START.x - 40} ${p.y} ${TOK_START.x} ${TOK_START.y}`} stroke={palette.blue} />)}
                <path d={`M ${GATE.x + 60} ${GATE.y + 20} L ${APPROVE.x - 60} ${APPROVE.y - 10}`} stroke={palette.mint} />
              </g>

              <g transform={`translate(${TENDER.x} ${TENDER.y})`} className="d-tender">
                <Shadow x={-10} y={-10} w={86} d={110} />
                <Stack n={12} w={76} d={100} accent={palette.blue} />
                <text x={0} y={-62} textAnchor="middle" className="svg-label strong small">Tender · 60 pages</text>
              </g>
              {scenario.suppliers.map((s) => (
                <g key={s.name} transform={`translate(${SUP_POS[s.name].x} ${SUP_POS[s.name].y})`} className="d-sup">
                  <Stack n={3} w={44} d={58} accent={palette.sand} />
                  <text x={0} y={-22} textAnchor="middle" className="svg-label small">{s.name}</text>
                </g>
              ))}

              <g transform={`translate(${ENG.x} ${ENG.y})`} className="d-engine sat"><Engine scale={0.78} /></g>

              {agents.map((a) => {
                const final = a.id === 'rfi' ? { t: 'Clarification required', c: palette.amber } : { t: 'Completed', c: palette.mint }
                return (
                  <g key={a.id} transform={`translate(${AG[a.id].x} ${AG[a.id].y})`}>
                    <g className={`sat d-ag-${a.id}`}><AgentStation label={a.short} /></g>
                    <g transform="translate(0 -84)">
                      <StatusPill cls={`st-pending-${a.id}`} text="Pending" color="#fff" stroke={palette.neutral} />
                      <StatusPill cls={`st-processing-${a.id}`} text="Processing" color="#fff" stroke={palette.blue} start={0} />
                      <StatusPill cls={`st-final-${a.id}`} text={final.t} color={final.c} />
                    </g>
                  </g>
                )
              })}

              <g transform={`translate(${GATE.x} ${GATE.y})`} className="d-gate">
                <Gate t="neutral" barTone="red" />
                <text x={0} y={46} textAnchor="middle" className="svg-label strong small">Compliance gate</text>
              </g>

              {scenario.suppliers.map((s) => (
                <g key={s.name} transform={`translate(${TOK_END[s.name].x} ${TOK_END[s.name].y})`}>
                  <g className={`tok-${s.name}`}>
                    <Box x={-14} y={-14} w={28} d={28} h={16} t={s.status === 'held' ? 'red' : 'mint'} />
                    <g className="tok-status" transform="translate(0 -40)">
                      <rect x={-72} y={-12} width={144} height={22} rx={11} fill={statusTone[s.status]} />
                      <text x={0} y={3} textAnchor="middle" className="svg-label tiny on-dark strong">{s.name} · {statusLabel[s.status]}</text>
                    </g>
                  </g>
                </g>
              ))}

              <g className="d-neg" transform="translate(1180 180)">
                <rect x={-80} y={-34} width={170} height={56} rx={14} fill="#fff" stroke={palette.blue} />
                <text x={-66} y={-14} className="svg-label tiny muted">Konkan · negotiated</text>
                <text x={-66} y={8} className="svg-label strong neg-old" textDecoration="line-through">{inr(scenario.negotiation.initialInr)}</text>
                <text x={10} y={8} className="svg-label strong neg-new">› {inr(scenario.negotiation.revisedInr)}</text>
              </g>
              <g className="d-clar" transform="translate(880 90)">
                <rect x={-90} y={-24} width={190} height={42} rx={14} fill="#fff" stroke={palette.amber} strokeWidth={1.5} />
                <text x={-76} y={2} className="svg-label small">“4 or 6 sq mm?” · asks supplier</text>
              </g>

              <g transform={`translate(${APPROVE.x} ${APPROVE.y})`}>
                <g className="d-approve sat"><Gate t="amber" barTone="amber" /></g>
                <g className="d-approve-lbl">
                  <text x={0} y={46} textAnchor="middle" className="svg-label strong small">Human approval</text>
                  <text x={0} y={64} textAnchor="middle" className="svg-label tiny muted">Pending · no PO issued</text>
                </g>
              </g>
              <g className="d-json" transform="translate(1330 230)">
                <Receipt t="paper" lines={5} />
                <text x={6} y={-12} textAnchor="middle" className="svg-label tiny mono">{'{ JSON }'}</text>
              </g>

              {/* travelling chips */}
              {(['Narmada', 'Konkan', 'Deccan', 'tender'] as const).map((k) => {
                const p = k === 'tender' ? TENDER : SUP_POS[k]
                return <g key={k} transform={`translate(${p.x} ${p.y})`}><g className={`chip dc-${k}`}><polygon points="0,-6 11,0 0,6 -11,0" fill={palette.coral} /></g></g>
              })}
              {agents.map((a) => <g key={a.id} transform={`translate(${ENG.x} ${ENG.y - 80})`}><g className={`chip dco-${a.id}`}><polygon points="0,-6 11,0 0,6 -11,0" fill={palette.mint} /></g></g>)}
            </svg>
          </div>
        </div>
      </Screen>
      <ComparisonNegotiationClarification />
      <AuthorizationAndJson />
    </>
  )
}

function StatusPill({ cls, text, color, stroke, start }: { cls: string; text: string; color: string; stroke?: string; start?: number }) {
  return (
    <g className={cls} style={start === 0 ? { opacity: 0 } : undefined}>
      <rect x={-62} y={-11} width={124} height={22} rx={11} fill={color} stroke={stroke ?? 'none'} />
      <text x={0} y={4} textAnchor="middle" className="svg-label tiny strong">{text}</text>
    </g>
  )
}

/* ── Screen B ─────────────────────────────────────────────────────────── */

function ComparisonNegotiationClarification() {
  const { inspect, demo, setDemo } = useStore()
  const negRef = useRef<HTMLDivElement>(null)
  const max = Math.max(...scenario.suppliers.map((s) => s.quoteInr))

  const openSupplier = (s: ScenarioSupplier) => {
    setDemo({ selectedSupplier: s.name })
    inspect({
      kicker: 'Synthetic scenario supplier',
      title: s.name,
      tone: statusTone[s.status],
      body: s.note,
      rows: [['Quotation', inr(s.quoteInr)], ['Status', statusLabel[s.status]], ...(s.reasonCode ? [['Reason code', s.reasonCode] as [string, string]] : [])],
      note: 'Controlled synthetic scenario. No additional supplier credentials or scores are shown because none were supplied.',
      evidenceIds: ['scenario'],
    })
  }

  const replayNeg = () => {
    const el = negRef.current
    if (!el) return
    const q = gsap.utils.selector(el)
    gsap.timeline()
      .fromTo(q('.ng-step'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.35, duration: 0.35 })
      .fromTo(q('.ng-old'), { textDecorationColor: 'transparent' }, { textDecorationColor: palette.red, duration: 0.2 }, 0.4)
  }

  useEffect(() => { if (demo.replayKey) replayNeg() }, [demo.replayKey])

  const build: Build = (tl, q) => {
    tl.from(q('.cmp, .neg, .clar'), { opacity: 0, y: 30, stagger: 0.2, duration: 0.6 }, 0)
    tl.from(q('.pillar'), { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.15, duration: 0.6 }, 0.3)
    tl.from(q('.ng-step'), { opacity: 0, y: 10, stagger: 0.2, duration: 0.3 }, 0.6)
    tl.from(q('.cl-step'), { opacity: 0, y: 10, stagger: 0.2, duration: 0.3 }, 0.8)
  }

  const choice = demo.clarification
  const n = scenario.negotiation

  return (
    <Screen width={1.35} build={build} className="ch6b" label="Chapter 06 comparison, negotiation and clarification">
      <div className="ch-layout three">
        <section className="cmp">
          <div className="kicker"><span className="kicker-n">03</span><span>Supplier comparison</span></div>
          <h3 className="subhead">The cheapest bid is not automatically the right one.</h3>
          <div className="pillars">
            <svg viewBox="-50 -290 520 370" role="img" aria-label="Quotation pillars for Narmada, Konkan and Deccan">
              <IsoDefs id="c" />
              {scenario.suppliers.map((s, i) => {
                const h = (s.quoteInr / max) * 170
                const [x, y] = P(i * 95, -i * 95)
                const sel = demo.selectedSupplier === s.name
                return (
                  <g key={s.name} transform={`translate(${x + 70} ${y - 10})`}>
                    <g className="hot" role="button" tabIndex={0} aria-label={`Inspect ${s.name}: ${inr(s.quoteInr)}, ${statusLabel[s.status]}`} onClick={() => openSupplier(s)} onKeyDown={(e) => e.key === 'Enter' && openSupplier(s)}>
                      <Shadow x={-30} y={-30} w={60} d={60} spread={6} />
                      <g className="pillar"><Box x={-30} y={-30} w={60} d={60} h={h} t={s.status === 'held' ? 'red' : 'mint'} sw={sel ? 2.5 : 1} /></g>
                      <text x={0} y={-h - 66} textAnchor="middle" className="svg-label strong">{inr(s.quoteInr)}</text>
                      <text x={0} y={-h - 48} textAnchor="middle" className={`svg-label tiny strong ${s.status === 'held' ? 'red' : 'mint'}`}>{statusLabel[s.status]}</text>
                      <text x={0} y={50} textAnchor="middle" className="svg-label strong small">{s.name}</text>
                    </g>
                  </g>
                )
              })}
            </svg>
          </div>
          <ul className="sup-list">
            {scenario.suppliers.map((s) => (
              <li key={s.name} className={s.status}>
                <button type="button" onClick={() => openSupplier(s)}>
                  <b>{s.name}</b><span className="mono">{inr(s.quoteInr)}</span><span className={`pill ${s.status}`}>{statusLabel[s.status]}</span>
                  <small>{s.note}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="neg" ref={negRef}>
          <div className="kicker"><span className="kicker-n">04</span><span>Negotiation</span></div>
          <h3 className="subhead">Konkan revises its quotation.</h3>
          <div className="ng-flow">
            <div className="ng-step ng-card"><span className="small muted">Original quotation</span><span className="ng-old mono">{inr(n.initialInr)}</span></div>
            <div className="ng-step ng-chat" aria-label="Negotiation conversation"><i /><i /><i /><span className="small">Negotiation conversation</span></div>
            <div className="ng-step ng-card"><span className="small muted">Revised commercial terms received</span><span className="mono">Updated quotation</span></div>
            <div className="ng-step ng-card new"><span className="small muted">Revised quotation</span><span className="mono ng-new">{inr(n.revisedInr)}</span></div>
            <div className="ng-step ng-result">
              <div><b className="mono">{inr(n.grossSavingInr)}</b><span className="small">gross savings</span></div>
              <div><b className="mono">{n.reductionPct}%</b><span className="small">negotiated reduction</span></div>
            </div>
            <div className="ng-step small">Konkan evaluation updated: <span className="pill eligible">ELIGIBLE</span></div>
          </div>
          <div className="row-actions">
            <button type="button" className="btn ghost" onClick={replayNeg}><Play size={14} /> Replay negotiation</button>
            <EvidenceTag id="neg-saving" label="Controlled synthetic scenario" />
          </div>
        </section>

        <section className="clar">
          <div className="kicker"><span className="kicker-n">05</span><span>Confidence & clarification</span></div>
          <h3 className="subhead">When unsure, the agent asks.</h3>
          <div className="chat">
            <div className="cl-step msg in"><span className="mono who">Supplier · WhatsApp</span>“Sir, 100 metres of <mark>4 or 6 sq mm</mark> FRLS cable available hai.”</div>
            <div className="cl-step detect">
              <span className={`state ${!choice ? 'on amber' : ''}`}>Ambiguous</span>
              <span className={`state ${!choice ? 'on amber' : ''}`}>Clarification required</span>
              <span className={`state ${choice ? 'on mint' : ''}`}>Confirmed</span>
            </div>
            <div className="cl-step msg out"><span className="mono who">RFI Agent</span>“{scenario.clarification.agentReply}”</div>
            <div className="cl-step options" role="group" aria-label="Simulate supplier reply">
              <span className="small muted">Simulate the supplier's reply:</span>
              {scenario.clarification.options.map((o) => (
                <button key={o} type="button" className={`btn ${choice === o ? 'on' : ''}`} aria-pressed={choice === o} onClick={() => setDemo({ clarification: o })}>{o}</button>
              ))}
            </div>
            {choice && (
              <ol className="match-path" aria-live="polite">
                <li className="mint">Supplier confirms <b>{choice}</b></li>
                <li className="violet">Catalogue match: <b>{choice} FRLS cable</b></li>
                <li className="blue">Technical evaluation continues against tender requirements</li>
              </ol>
            )}
            <p className="small muted">Illustrative message. Confidence is shown as categories; no numeric score is claimed.</p>
          </div>
        </section>
      </div>
    </Screen>
  )
}

/* ── Screen C ─────────────────────────────────────────────────────────── */

function AuthorizationAndJson() {
  const { demo, setDemo, resetDemo, inspect } = useStore()
  const [copied, setCopied] = useState(false)
  const receiptRef = useRef<HTMLDivElement>(null)
  const json = buildScenarioJson(demo.approved)

  const approve = () => {
    setDemo({ approved: true })
    requestAnimationFrame(() => {
      if (receiptRef.current) gsap.fromTo(receiptRef.current, { y: 60, opacity: 0, rotateX: 30 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.8, ease: 'back.out(1.5)' })
    })
  }
  const copy = async () => {
    const text = JSON.stringify(json, null, 2)
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  const inspectSupplier = (name: string) => {
    const s = scenario.suppliers.find((x) => x.name === name)!
    setDemo({ selectedSupplier: name })
    inspect({ kicker: 'JSON supplier entry', title: s.name, tone: statusTone[s.status], body: s.note, rows: [['quote_inr', String(s.quoteInr)], ['status', s.status], ...(s.reasonCode ? [['reason', s.reasonCode] as [string, string]] : [])], evidenceIds: ['scenario'] })
  }

  const build: Build = (tl, q) => {
    tl.from(q('.auth, .json-col'), { opacity: 0, y: 30, stagger: 0.2, duration: 0.6 }, 0)
  }

  return (
    <Screen width={1.2} build={build} className="ch6c" label="Chapter 06 human authorization and structured output">
      <div className="ch-layout two-equal">
        <section className="auth">
          <div className="kicker"><span className="kicker-n">06</span><span>Human authorization</span></div>
          <h3 className="subhead">Money moves only after a person says yes.</h3>
          <div className={`auth-stage ${demo.approved ? 'approved' : ''}`}>
            <svg viewBox="-200 -150 400 230" role="img" aria-label={demo.approved ? 'Approval gate open: simulated approval recorded' : 'Approval gate closed: awaiting human approval'}>
              <IsoDefs id="g" />
              <g transform="scale(1.6)"><Gate t={demo.approved ? 'mint' : 'amber'} barTone={demo.approved ? 'mint' : 'amber'} open={demo.approved} /></g>
              <text x={0} y={60} textAnchor="middle" className="svg-label strong">{demo.approved ? 'Approved (simulated)' : 'Awaiting human approval'}</text>
            </svg>
            <div className="auth-rec">
              <div className="small muted">Recommendation</div>
              <div><b>Deccan</b> · <span className="mono">{inr(13216)}</span></div>
              <div className="small">Selected under the documented procurement policy.</div>
            </div>
          </div>
          <div className="row-actions">
            {!demo.approved ? (
              <button type="button" className="btn primary" onClick={approve}><ShieldCheck size={16} /> Approve simulated purchase order</button>
            ) : (
              <button type="button" className="btn" onClick={resetDemo}><RotateCcw size={14} /> Reset</button>
            )}
          </div>
          {demo.approved && (
            <div className="po" ref={receiptRef} role="status">
              <div className="po-head"><span className="mono">SIMULATED PURCHASE ORDER</span><span className="pill eligible">APPROVED · DEMO</span></div>
              <dl>
                <div><dt>Reference</dt><dd className="mono">SIM-DEMO-0001</dd></div>
                <div><dt>Supplier</dt><dd>Deccan</dd></div>
                <div><dt>Amount</dt><dd className="mono">{inr(13216)}</dd></div>
                <div><dt>Financial commitment</dt><dd>None. Illustration only.</dd></div>
              </dl>
              <div className="po-foot mono">NOT ISSUED · NOT SENT · NO PAYMENT</div>
            </div>
          )}
          <p className="small muted">Runs entirely in this browser. It never makes purchases, initiates payments, sends messages, calls suppliers or connects to the procurement backend.</p>
        </section>

        <section className="json-col">
          <div className="kicker"><span className="kicker-n">07</span><span>Structured output</span></div>
          <h3 className="subhead">The decision, as data.</h3>
          <div className="json-tools">
            <button type="button" className="btn ghost" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : 'Copy JSON'}</button>
            <button type="button" className="btn ghost" onClick={resetDemo}><RotateCcw size={14} /> Reset demonstration</button>
            <button type="button" className="btn ghost" onClick={() => nav.goTo(5)}><Play size={14} /> Replay animation</button>
          </div>
          <JsonView actions data={json} highlightSupplier={demo.selectedSupplier} onSupplierClick={inspectSupplier} />
          <p className="small muted">Illustrative presentation schema built from the supplied scenario. Not the backend response contract. <code>approval_status</code> changes locally when you approve.</p>
        </section>
      </div>
    </Screen>
  )
}
