import { useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { inputByKind, type InputKind } from '../data/demo'
import { useStore } from '../state/store'
import { anchorOf, type TipAnchor } from '../layout/anchor'
import {
  IsoScene, Plate, Shadow, Flow, Packet, Token, Pill, curveD, palette,
  TenderBinder, Phone, Scanner, VoiceDevice, PdfQuote, Spreadsheet,
  SuperlinkedEngine, ENGINE_PORTS, ENGINE_STATE_LABEL, Workstation, ApprovalConsole, P, type EngineState, type Role, type TokenKind,
} from '../components/isometric'

const VB = { w: 1120, h: 720 }
const INPUT_PLATE = { x: 238, y: 392 }
const ENGINE = { x: 596, y: 404 }
const AGENT_PLATE = { x: 918, y: 268 }
const AGENT_SCALE = 0.78
const APPROVE = { x: 948, y: 560 }

const INPUTS: { kind: InputKind; wx: number; wy: number; token: TokenKind }[] = [
  { kind: 'tender', wx: -62, wy: -100, token: 'doc' },
  { kind: 'scan', wx: -62, wy: 4, token: 'text' },
  { kind: 'whatsapp', wx: 66, wy: -100, token: 'text' },
  { kind: 'pdf', wx: -62, wy: 104, token: 'doc' },
  { kind: 'voice', wx: 66, wy: 4, token: 'audio' },
  { kind: 'excel', wx: 66, wy: 104, token: 'record' },
]
const inPos = (i: (typeof INPUTS)[number]) => {
  const [a, b] = P(i.wx, i.wy)
  return { x: INPUT_PLATE.x + a, y: INPUT_PLATE.y + b }
}

const AGENTS: { id: Role; label: string; wx: number; wy: number }[] = [
  { id: 'validation', label: 'Validation', wx: -78, wy: -78 },
  { id: 'rfi', label: 'RFI', wx: 78, wy: -78 },
  { id: 'technical', label: 'Technical', wx: -78, wy: 78 },
  { id: 'financial', label: 'Financial', wx: 78, wy: 78 },
]
const agPos = (a: (typeof AGENTS)[number]) => {
  const [x, y] = P(a.wx, a.wy)
  return { x: AGENT_PLATE.x + x * AGENT_SCALE, y: AGENT_PLATE.y + y * AGENT_SCALE }
}

const ENG_IN = { x: ENGINE.x + ENGINE_PORTS.in.x, y: ENGINE.y + ENGINE_PORTS.in.y }
const ENG_OUT = { x: ENGINE.x + ENGINE_PORTS.out.x, y: ENGINE.y + ENGINE_PORTS.out.y }

const inPath = (i: (typeof INPUTS)[number]) => {
  const p = inPos(i)
  return curveD({ x: p.x + 40, y: p.y + 6 }, ENG_IN, 0.55)
}
const outPath = (a: (typeof AGENTS)[number]) => {
  const p = agPos(a)
  return curveD(ENG_OUT, { x: p.x - 44, y: p.y + 28 }, 0.5)
}
const recPath = `M${agPos(AGENTS[3]).x + 10} ${agPos(AGENTS[3]).y + 50} C${agPos(AGENTS[3]).x + 10} ${APPROVE.y - 60}, ${APPROVE.x + 10} ${APPROVE.y - 90}, ${APPROVE.x} ${APPROVE.y - 44}`

function InputObject({ kind }: { kind: InputKind }) {
  switch (kind) {
    case 'tender': return <TenderBinder w={74} d={94} h={30} />
    case 'whatsapp': return <Phone w={44} d={80} />
    case 'scan': return <Scanner w={86} d={74} />
    case 'voice': return <VoiceDevice w={80} d={56} />
    case 'pdf': return <PdfQuote w={58} d={76} />
    case 'excel': return <Spreadsheet w={70} d={66} />
  }
}

const STATES: [number, EngineState][] = [[0, 'idle'], [0.12, 'receive'], [0.3, 'extract'], [0.4, 'structure'], [0.5, 'embed'], [0.6, 'output']]

export function Ch01Intro() {
  const [hover, setHover] = useState<InputKind | null>(null)
  const [tipPos, setTipPos] = useState<TipAnchor | null>(null)
  const [eng, setEng] = useState<EngineState>('idle')
  const last = useRef<EngineState>('idle')
  const { reducedMotion } = useStore()

  const onProgress = (p: number) => {
    let s: EngineState = 'idle'
    for (const [t, v] of STATES) if (p >= t) s = v
    if (p >= 0.98) s = 'output'
    if (s !== last.current) { last.current = s; setEng(s) }
  }

  const build: Build = (tl, q) => {
    tl.from(q('.hero-step'), { opacity: 0.3, stagger: 0.9, duration: 0.4 }, 0.3)
    tl.from(q('.h-input'), { y: -14, stagger: 0.07, duration: 0.5, ease: 'power2.out' }, 0)
    tl.from(q('.h-inflow'), { opacity: 0.3, stagger: 0.06, duration: 0.4 }, 0.3)
    INPUTS.forEach((inp, i) => {
      const tok = q(`.tok-in-${inp.kind}`)
      tl.fromTo(tok, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.5 + i * 0.1)
        .fromTo(tok, { motionPath: { path: inPath(inp), end: 0 } }, { motionPath: { path: inPath(inp), start: 0, end: 1 }, duration: 1.0, ease: 'power1.inOut' }, 0.5 + i * 0.1)
        .to(tok, { opacity: 0, duration: 0.12 }, 1.45 + i * 0.1)
    })
    tl.from(q('.h-engine-glow'), { opacity: 0, duration: 0.6 }, 1.2)
    tl.from(q('.h-outflow'), { opacity: 0.3, stagger: 0.08, duration: 0.4 }, 2.0)
    AGENTS.forEach((a, i) => {
      const tok = q(`.tok-out-${a.id}`)
      tl.fromTo(tok, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 2.1 + i * 0.1)
        .fromTo(tok, { motionPath: { path: outPath(a), end: 0 } }, { motionPath: { path: outPath(a), start: 0, end: 1 }, duration: 0.8, ease: 'power1.inOut' }, 2.1 + i * 0.1)
        .to(tok, { opacity: 0, duration: 0.1 }, 2.9 + i * 0.1)
      tl.from(q(`.h-agent-${a.id}`), { filter: 'saturate(0.15) brightness(1.04)', duration: 0.4 }, 2.8 + i * 0.1)
    })
    tl.from(q('.h-recflow'), { opacity: 0.25, duration: 0.4 }, 3.3)
    tl.from(q('.h-approve'), { y: 20, filter: 'saturate(0.2)', duration: 0.7, ease: 'power3.out' }, 3.4)
    tl.from(q('.h-approve-pill'), { opacity: 0, y: 8, duration: 0.4 }, 3.8)
    tl.to({}, { duration: 0.6 })
  }

  const hov = hover ? inputByKind(hover) : null

  return (
    <Screen hold={0.7} build={build} onProgress={onProgress} className="hero" label="Chapter 01 hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="hero-meta mono">BidTrust AI · Infer-a-Thon · Track 01</div>
          <h1 className="hero-title">Procurement.<br /><span>Reimagined.</span></h1>
          <p className="lede">
            BidTrust AI transforms fragmented supplier quotations into evidence-backed purchasing decisions through specialized procurement agents powered by{' '}
            <strong className="sl">Superlinked</strong>.
          </p>
          <ul className="caps">
            <li><span className="cap-n mono">01</span>Understand fragmented information.</li>
            <li><span className="cap-n mono">02</span>Evaluate suppliers intelligently.</li>
            <li><span className="cap-n mono">03</span>Act with human-controlled commitments.</li>
          </ul>
          <div className="powered"><span className="powered-dot" />Powered by <b>Superlinked SIE</b></div>
          <div className="scroll-cue" aria-hidden>
            <span>Scroll to explore</span>
            <span className="cue-line"><i /></span>
            <ArrowRight size={16} />
          </div>
        </div>

        <div className="scene hero-scene">
          <IsoScene w={VB.w} h={VB.h} gridOrigin={[ENGINE.x, ENGINE.y]} camera="ch1" label="Supplier inputs flow into the Superlinked SIE engine, then to four procurement agents, producing a recommendation that waits at a human approval console">
            {/* flows */}
            {INPUTS.map((i) => <g key={i.kind} className="h-inflow"><Flow d={inPath(i)} state="idle" /></g>)}
            {AGENTS.map((a) => <g key={a.id} className="h-outflow"><Flow d={outPath(a)} state="active" color={palette.blue} /></g>)}
            <g className="h-recflow"><Flow d={recPath} state="done" /></g>

            {/* inputs */}
            <g data-focus="ch1-inputs">
              <g transform={`translate(${INPUT_PLATE.x} ${INPUT_PLATE.y})`}>
                <Shadow x={-140} y={-165} w={280} d={330} spread={10} round />
                <Plate x={-140} y={-165} w={280} d={330} h={10} r={24} t="cream" />
              </g>
              {INPUTS.map((inp) => {
                const data = inputByKind(inp.kind)
                const p = inPos(inp)
                return (
                  <g key={inp.kind} transform={`translate(${p.x} ${p.y - 10})`}>
                    <g
                      className={`h-input hot ${hover === inp.kind ? 'is-hover' : ''}`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${data.label}: ${data.hover}`}
                      data-cue={`ch1-input-${inp.kind}`}
                      onMouseEnter={(e) => { setHover(inp.kind); setTipPos(anchorOf(e.currentTarget)) }}
                      onMouseLeave={() => setHover(null)}
                      onFocus={(e) => { setHover(inp.kind); setTipPos(anchorOf(e.currentTarget)) }}
                      onBlur={() => setHover(null)}
                    >
                      <InputObject kind={inp.kind} />
                    </g>
                  </g>
                )
              })}
              <Pill x={INPUT_PLATE.x - 40} y={INPUT_PLATE.y + 196} text="supplier inputs · 6 formats" tone="paper" dot />
            </g>

            {/* engine */}
            <g data-focus="ch1-engine">
              <g transform={`translate(${ENGINE.x} ${ENGINE.y})`}>
                <ellipse className="h-engine-glow" cx={0} cy={-40} rx={170} ry={90} fill="url(#iso-glow)" />
                <SuperlinkedEngine state={eng} />
              </g>
              <Pill x={ENGINE.x} y={ENGINE.y - 172} text="Superlinked SIE" tone="coral" bold />
              <Pill x={ENGINE.x} y={ENGINE.y + 150} text={ENGINE_STATE_LABEL[eng]} tone={eng === 'idle' ? 'paper' : 'ink'} dot />
            </g>

            {/* agents */}
            <g data-focus="ch1-agents">
              <g transform={`translate(${AGENT_PLATE.x} ${AGENT_PLATE.y}) scale(${AGENT_SCALE})`}>
                <Shadow x={-160} y={-160} w={320} d={320} spread={10} round />
                <Plate x={-160} y={-160} w={320} d={320} h={10} r={28} t="#E4EBFC" />
              </g>
              {AGENTS.map((a) => {
                const p = agPos(a)
                return (
                  <g key={a.id} transform={`translate(${p.x} ${p.y - 8}) scale(${AGENT_SCALE})`}>
                    <g className={`h-agent-${a.id}`}><Workstation role={a.id} status="running" /></g>
                  </g>
                )
              })}
              {AGENTS.map((a) => {
                const p = agPos(a)
                return <Pill key={a.id} x={p.x} y={p.y + 52} text={a.label} tone="blue" size={10.5} />
              })}
            </g>

            {/* approval */}
            <g data-focus="ch1-approval">
              <g transform={`translate(${APPROVE.x} ${APPROVE.y}) scale(0.85)`}><g className="h-approve"><ApprovalConsole /></g></g>
              <g className="h-approve-pill">
                <Pill x={APPROVE.x - 10} y={APPROVE.y + 78} text="recommendation · human approval required" tone="amber" dot />
              </g>
            </g>

            {/* travelling tokens (scroll-driven) */}
            {INPUTS.map((i) => <g key={i.kind} className={`chip tok-in-${i.kind}`}><Token kind={i.token} /></g>)}
            {AGENTS.map((a) => <g key={a.id} className={`chip tok-out-${a.id}`}><Token kind="record" /></g>)}

            {!reducedMotion && (
              <g className="ambient">
                {AGENTS.map((a, k) => <Packet key={a.id} path={outPath(a)} kind="record" dur={3} delay={k * 0.7} scale={0.85} />)}
                {INPUTS.filter((_, k) => k % 2 === 0).map((i, k) => <Packet key={i.kind} path={inPath(i)} kind={i.token} dur={3.6} delay={k * 1.1} scale={0.85} />)}
              </g>
            )}
          </IsoScene>

          {hov && tipPos && (
            <div className="tip" style={{ left: tipPos.x, top: tipPos.y }} role="tooltip">
              <strong>{hov.label}</strong>
              <span>{hov.hover}</span>
            </div>
          )}

          <ol className="hero-steps">
            <li className="hero-step"><span className="mono">1</span>Fragmented inputs</li>
            <li className="hero-step sl-step"><span className="mono">2</span>Superlinked SIE</li>
            <li className="hero-step"><span className="mono">3</span>Specialized agents</li>
            <li className="hero-step"><span className="mono">4</span>Recommendation</li>
          </ol>
        </div>
      </div>
    </Screen>
  )
}
