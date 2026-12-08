import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Check, Copy, RotateCcw, Play, ShieldCheck } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, inr } from '../components/ui'
import { JsonView } from '../components/JsonView'
import { textW, FitSvg, IsoScene, IsoDefs, Prism, RoundBlock, Footprint, Shadow, Flow, Pill, Note, Token, TenderBinder, PdfQuote, SuperlinkedEngine, Workstation, ComplianceGate, ApprovalConsole, P, palette, curveD, type Role } from '../components/isometric'
import { agents } from '../data/agents'
import { buildScenarioJson, scenario, type ScenarioSupplier } from '../data/demo'
import { useStore } from '../state/store'
import { nav } from '../state/nav'
import { useRevealOnOpen } from '../layout/reveal'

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
  Konkan: { x: 1185, y: 335 },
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
    // 01 ingestion
    tl.from(q('.d-tender, .d-sup'), { y: -30, stagger: 0.1, duration: 0.5, ease: 'back.out(1.4)' }, 0.1)
    ;['Narmada', 'Konkan', 'Deccan', 'tender'].forEach((k, i) => {
      const from = k === 'tender' ? TENDER : SUP_POS[k]
      const chip = q(`.dc-${k}`)
      tl.fromTo(chip, { x: 0, y: 0, opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.6 + i * 0.1)
        .to(chip, { x: ENG.x - from.x, y: ENG.y - 80 - from.y, duration: 0.7, ease: 'power1.inOut' }, 0.7 + i * 0.1)
        .to(chip, { opacity: 0, duration: 0.1 }, 1.4 + i * 0.1)
    })
    tl.from(q('.d-engine'), { y: 10, duration: 0.4 }, 1.0)
    // 02 agents
    agents.forEach((a, i) => {
      const chip = q(`.dco-${a.id}`)
      tl.fromTo(chip, { x: 0, y: 0, opacity: 0 }, { opacity: 1, duration: 0.1 }, 1.8 + i * 0.08)
        .to(chip, { x: AG[a.id].x - ENG.x, y: AG[a.id].y - 20 - (ENG.y - 80), duration: 0.6 }, 1.85 + i * 0.08)
        .to(chip, { opacity: 0, duration: 0.1 }, 2.45 + i * 0.08)
      tl.from(q(`.d-ag-${a.id}`), { y: -8, duration: 0.35, ease: 'power2.out' }, 2.3 + i * 0.08)
      tl.fromTo(q(`.st-pending-${a.id}`), { opacity: 1 }, { opacity: 0, duration: 0.2 }, 2.4)
      tl.fromTo(q(`.st-processing-${a.id}`), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 2.4)
      tl.to(q(`.st-processing-${a.id}`), { opacity: 0, duration: 0.2 }, 2.9 + i * 0.15)
      tl.from(q(`.st-final-${a.id}`), { opacity: 0, duration: 0.2 }, 2.9 + i * 0.15)
    })
    // 03 comparison at compliance gate
    tl.from(q('.d-gate'), { y: 12, duration: 0.4 }, 3.4)
    ;(['Narmada', 'Konkan', 'Deccan'] as const).forEach((n, i) => {
      const end = TOK_END[n]
      tl.from(q(`.tok-${n}`), { x: TOK_START.x - end.x, y: TOK_START.y - end.y, opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 3.6 + i * 0.15)
    })
    tl.from(q('.tok-status'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.3, ease: 'back.out(2)' }, 4.3)
    // 04 negotiation
    tl.from(q('.d-neg'), { opacity: 0, y: 20, duration: 0.4 }, 4.8)
    tl.from(q('.neg-old'), { opacity: 0, duration: 0.3 }, 5.2)
    tl.from(q('.neg-new'), { opacity: 0, x: -10, duration: 0.3 }, 5.3)
    // 05 clarification
    tl.from(q('.d-clar'), { opacity: 0, y: 20, duration: 0.4 }, 5.7)
    // 06 approval
    tl.from(q('.d-approve'), { y: 14, duration: 0.45, ease: 'power3.out' }, 6.4)
    tl.from(q('.d-approve-lbl'), { opacity: 0, duration: 0.3 }, 6.6)
    // 07 output
    tl.from(q('.d-json'), { opacity: 0, y: 20, duration: 0.4 }, 7.0)
    tl.to({}, { duration: 0.4 })
  }

  return (
    <>
      <Screen hold={1.2} build={build} reveal=".d-head > *" onProgress={onProgress} className="ch6a" label="Chapter 06 procurement walkthrough">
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
            <IsoScene w={1420} h={560} gridOrigin={[ENG.x, ENG.y]} camera="ch6" label="Walkthrough: tender and three supplier quotations enter Superlinked SIE, four agents evaluate, Narmada is held at the compliance gate, Konkan is negotiated, a clarification is requested, and Deccan waits at the human approval console">
              {/* links */}
              {[...Object.values(SUP_POS), TENDER].map((p, i) => <Flow key={i} d={curveD({ x: p.x + 30, y: p.y + 20 }, { x: ENG.x - 70, y: ENG.y - 30 }, 0.6)} state="idle" />)}
              {Object.values(AG).map((p, i) => <Flow key={'a' + i} d={curveD({ x: ENG.x + 70, y: ENG.y - 30 }, { x: p.x - 40, y: p.y + 10 }, 0.5)} state="active" color={palette.blue} />)}
              {Object.values(AG).map((p, i) => <Flow key={'g' + i} d={curveD({ x: p.x + 44, y: p.y + 6 }, { x: TOK_START.x - 30, y: TOK_START.y }, 0.5)} state="idle" />)}
              <Flow d={`M ${TOK_END.Deccan.x + 30} ${TOK_END.Deccan.y + 10} C ${TOK_END.Deccan.x + 70} ${TOK_END.Deccan.y + 10}, ${APPROVE.x - 90} ${APPROVE.y}, ${APPROVE.x - 60} ${APPROVE.y}`} state="done" />
              <g transform={`translate(${TOK_END.Narmada.x} ${TOK_END.Narmada.y})`}><Footprint x={-30} y={-30} w={60} d={60} color={palette.red} dash="5 4" opacity={0.9} /></g>
              <Flow d={`M ${TOK_START.x} ${TOK_START.y} L ${TOK_END.Narmada.x + 10} ${TOK_END.Narmada.y + 22}`} state="blocked" />

              <g transform={`translate(${TENDER.x} ${TENDER.y})`} data-focus="ch6-tender"><g className="d-tender">
                <g transform="scale(0.85)"><TenderBinder /></g>
                <Pill x={0} y={-74} text="tender · 60 pages" tone="paper" size={10} bold />
              </g></g>
              {scenario.suppliers.map((s) => (
                <g key={s.name} transform={`translate(${SUP_POS[s.name].x} ${SUP_POS[s.name].y})`} data-focus="ch6-suppliers"><g className="d-sup">
                  <g transform="scale(0.62)"><PdfQuote /></g>
                  <Pill x={0} y={-46} text={s.name} tone="paper" size={10} />
                </g></g>
              ))}

              <g transform={`translate(${ENG.x} ${ENG.y})`} data-focus="ch6-engine"><g className="d-engine"><g transform="scale(0.62)"><SuperlinkedEngine state="structure" /></g></g></g>

              {agents.map((a) => {
                const final = a.id === 'rfi' ? { t: 'Clarification required', c: palette.amber } : { t: 'Completed', c: palette.mint }
                return (
                  <g key={a.id} transform={`translate(${AG[a.id].x} ${AG[a.id].y})`} data-focus={`ch6-agent-${a.id}`}>
                    <g className={`d-ag-${a.id}`} transform="scale(0.6)"><Workstation role={a.id as Role} status={a.id === 'rfi' ? 'waiting' : 'done'} /></g>
                    <g transform="translate(0 -84)">
                      <StatusPill cls={`st-pending-${a.id}`} text="Pending" color="#fff" stroke={palette.neutral} />
                      <StatusPill cls={`st-processing-${a.id}`} text="Processing" color="#fff" stroke={palette.blue} start={0} />
                      <StatusPill cls={`st-final-${a.id}`} text={final.t} color={final.c} />
                    </g>
                  </g>
                )
              })}

              <g transform={`translate(${GATE.x} ${GATE.y})`} className="d-gate" data-focus="ch6-gate">
                <g transform="scale(0.8)"><ComplianceGate state="hold" /></g>
                <Pill x={0} y={54} text="compliance gate" tone="paper" size={10} bold />
              </g>

              {scenario.suppliers.map((s) => (
                <g key={s.name} transform={`translate(${TOK_END[s.name].x} ${TOK_END[s.name].y})`}>
                  <g className={`tok-${s.name}`}>
                    <RoundBlock x={-16} y={-16} w={32} d={32} h={16} r={8} t={s.status === 'held' ? 'red' : 'mint'} />
                    <g transform="translate(0 -22)"><Token kind={s.status === 'held' ? 'hold' : 'check'} /></g>
                    {/* status sits beside its token, on the side away from the gate and the approval console */}
                    <g transform={`translate(${s.name === 'Deccan' ? -26 : s.name === 'Konkan' ? 0 : 26} ${s.name === 'Konkan' ? -50 : -10})`}><g className="tok-status">
                      <Pill x={0} y={0} align={s.name === 'Deccan' ? 'end' : s.name === 'Konkan' ? 'middle' : 'start'} text={`${s.name} · ${statusLabel[s.status]}`} tone={s.status === 'held' ? 'red' : 'mint'} size={10} bold />
                    </g></g>
                  </g>
                </g>
              ))}

              <g transform="translate(1110 128)" data-focus="ch6-neg"><g className="d-neg">
                <Note x={0} y={0} w={190} title="Konkan · negotiated" tone="blue" hl={1} lines={[`was  ${inr(scenario.negotiation.initialInr)}`, `now  ${inr(scenario.negotiation.revisedInr)}`]} />
                <path className="neg-old" d="M46 40 H106" stroke={palette.red} strokeWidth={2} />
                <g className="neg-new" />
              </g></g>
              <g data-focus="ch6-clar"><g className="d-clar">
                <Pill x={AG.rfi.x + 78} y={AG.rfi.y - 132} anchor={{ x: AG.rfi.x + 14, y: AG.rfi.y - 58 }} text="“4 or 6 sq mm?” · RFI asks supplier" tone="amber" dot size={10.5} />
              </g></g>

              <g transform={`translate(${APPROVE.x} ${APPROVE.y})`} data-focus="ch6-approve">
                <g className="d-approve" transform="scale(0.72)"><ApprovalConsole /></g>
                <g className="d-approve-lbl">
                  <Pill x={0} y={58} text="human approval · pending" tone="amber" dot size={10} />
                  <Pill x={0} y={84} text="no PO issued" tone="paper" size={9.5} />
                </g>
              </g>
              <g transform="translate(1262 250)" data-focus="ch6-json"><g className="d-json">
                <Note x={0} y={0} w={150} title="{ json }" lines={['scenario: synthetic', 'approval: pending', 'commitment: false']} />
              </g></g>

              {/* travelling chips */}
              {(['Narmada', 'Konkan', 'Deccan', 'tender'] as const).map((k) => {
                const p = k === 'tender' ? TENDER : SUP_POS[k]
                return <g key={k} transform={`translate(${p.x} ${p.y})`}><g className={`chip dc-${k}`}><Token kind="doc" /></g></g>
              })}
              {agents.map((a) => <g key={a.id} transform={`translate(${ENG.x} ${ENG.y - 80})`}><g className={`chip dco-${a.id}`}><Token kind="record" /></g></g>)}
            </IsoScene>
          </div>
        </div>
      </Screen>
      <ComparisonNegotiationClarification />
      <AuthorizationAndJson />
    </>
  )
}

function StatusPill({ cls, text, color, stroke, start }: { cls: string; text: string; color: string; stroke?: string; start?: number }) {
  // Width follows the text, so long states ("Clarification required") are never cut off.
  const w = Math.max(96, textW(text, 10) + 22)
  return (
    <g className={cls} style={start === 0 ? { opacity: 0 } : undefined}>
      <rect x={-w / 2 + 2} y={-9} width={w} height={22} rx={11} fill="#202536" />
      <rect x={-w / 2} y={-11} width={w} height={22} rx={11} fill={color} stroke={stroke ?? "#202536"} strokeWidth={1.6} />
      <text x={0} y={4} textAnchor="middle" className="iso-mono" fontSize={10} fontWeight={700} fill="#202536">{text}</text>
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
  const pathRef = useRef<HTMLOListElement>(null)
  useRevealOnOpen(!!choice, pathRef)
  const n = scenario.negotiation

  return (
    <Screen width={1.35} build={build} className="ch6b" label="Chapter 06 comparison, negotiation and clarification">
      <div className="ch-layout three">
        <section className="cmp">
          <div className="kicker"><span className="kicker-n">03</span><span>Supplier comparison</span></div>
          <h3 className="subhead">The cheapest bid is not automatically the right one.</h3>
          <div className="pillars">
            <FitSvg viewBox="-50 -290 520 370" role="img" aria-label="Quotation pillars for Narmada, Konkan and Deccan">
              <IsoDefs />
              {scenario.suppliers.map((s, i) => {
                const h = (s.quoteInr / max) * 170
                const [x, y] = P(i * 95, -i * 95)
                const sel = demo.selectedSupplier === s.name
                return (
                  <g key={s.name} transform={`translate(${x + 70} ${y - 10})`}>
                    <g className="hot" role="button" tabIndex={0} aria-label={`Inspect ${s.name}: ${inr(s.quoteInr)}, ${statusLabel[s.status]}`} onClick={() => openSupplier(s)} onKeyDown={(e) => e.key === 'Enter' && openSupplier(s)}>
                      <Shadow x={-30} y={-30} w={60} d={60} spread={6} />
                      <g className="pillar"><Prism x={-30} y={-30} w={60} d={60} h={h} t={s.status === 'held' ? 'red' : 'mint'} sw={sel ? 3 : 2} /></g>
                      <text x={0} y={-h - 66} textAnchor="middle" className="svg-label strong">{inr(s.quoteInr)}</text>
                      <text x={0} y={-h - 48} textAnchor="middle" className={`svg-label tiny strong ${s.status === 'held' ? 'red' : 'mint'}`}>{statusLabel[s.status]}</text>
                      <text x={0} y={50} textAnchor="middle" className="svg-label strong small">{s.name}</text>
                    </g>
                  </g>
                )
              })}
            </FitSvg>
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
                <button key={o} type="button" data-cue={`ch6-clar-${o.split(' ')[0]}`} className={`btn ${choice === o ? 'on' : ''}`} aria-pressed={choice === o} onClick={() => setDemo({ clarification: o })}>{o}</button>
              ))}
            </div>
            {choice && (
              <ol className="match-path" aria-live="polite" ref={pathRef}>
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
  useRevealOnOpen(demo.approved, receiptRef)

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
            <FitSvg viewBox="-200 -150 400 230" role="img" aria-label={demo.approved ? 'Approval gate open: simulated approval recorded' : 'Approval gate closed: awaiting human approval'}>
              <IsoDefs />
              <g transform="translate(0 -20) scale(1.25)" data-cue="ch6-approval-console"><ApprovalConsole approved={demo.approved} /></g>
              <text x={0} y={60} textAnchor="middle" className="svg-label strong">{demo.approved ? 'Approved (simulated)' : 'Awaiting human approval'}</text>
            </FitSvg>
            <div className="auth-rec">
              <div className="small muted">Recommendation</div>
              <div><b>Deccan</b> · <span className="mono">{inr(13216)}</span></div>
              <div className="small">Selected under the documented procurement policy.</div>
            </div>
          </div>
          <div className="row-actions">
            {!demo.approved ? (
              <button type="button" className="btn primary" data-cue="ch6-approve-btn" onClick={approve}><ShieldCheck size={16} /> Approve simulated purchase order</button>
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
