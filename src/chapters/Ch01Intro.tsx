import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { AgentStation, ChatObj, Engine, IsoDefs, Packet, PdfObj, Receipt, ScanObj, SpreadsheetObj, Stack, WaveObj, FloorGrid, palette, Shadow } from '../iso/iso'
import { inputByKind, type InputKind } from '../data/demo'
import { useStore } from '../state/store'

const VB = { w: 1040, h: 700 }
const ENGINE = { x: 560, y: 380 }
const ENGINE_IN = { x: 560, y: 300 }

const INPUTS: { kind: InputKind; x: number; y: number; color: string; cx: number; cy: number }[] = [
  { kind: 'tender', x: 150, y: 96, color: palette.neutral, cx: 150, cy: 130 },
  { kind: 'whatsapp', x: 345, y: 80, color: palette.mint, cx: 345, cy: 125 },
  { kind: 'scan', x: 80, y: 285, color: palette.sand, cx: 80, cy: 320 },
  { kind: 'voice', x: 270, y: 262, color: palette.violet, cx: 270, cy: 280 },
  { kind: 'pdf', x: 120, y: 470, color: palette.coral, cx: 120, cy: 505 },
  { kind: 'excel', x: 320, y: 500, color: palette.mint, cx: 320, cy: 535 },
]

const AGENTS = [
  { id: 'validation', label: 'Validation', x: 820, y: 150 },
  { id: 'rfi', label: 'RFI', x: 950, y: 225 },
  { id: 'technical', label: 'Technical', x: 820, y: 300 },
  { id: 'financial', label: 'Financial', x: 950, y: 375 },
]
const REC = { x: 840, y: 540 }

function InputObject({ kind }: { kind: InputKind }) {
  switch (kind) {
    case 'pdf': return <PdfObj />
    case 'excel': return <SpreadsheetObj />
    case 'whatsapp': return <ChatObj />
    case 'voice': return <WaveObj animated />
    case 'scan': return <ScanObj />
    case 'tender': return <Stack n={7} w={66} d={88} accent={palette.blue} />
  }
}

const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const mx = (a.x + b.x) / 2
  return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`
}

export function Ch01Intro() {
  const [hover, setHover] = useState<InputKind | null>(null)
  const { reducedMotion } = useStore()

  const build: Build = (tl, q) => {
    tl.from(q('.hero-step'), { opacity: 0.25, stagger: 0.9, duration: 0.4 }, 0.3)
    // inputs: data chips travel into the engine
    INPUTS.forEach((inp, i) => {
      const chip = q(`.chip-in-${inp.kind}`)
      tl.fromTo(chip, { x: 0, y: 0, opacity: 0 }, { opacity: 1, duration: 0.15 }, i * 0.12)
        .to(chip, { x: ENGINE_IN.x - inp.cx, y: ENGINE_IN.y - inp.cy, duration: 1.1, ease: 'power1.inOut' }, i * 0.12 + 0.1)
        .to(chip, { opacity: 0, duration: 0.15 }, i * 0.12 + 1.15)
    })
    tl.from(q('.inputs-dim'), { opacity: 1, duration: 0.6 }, 0.5)
    tl.from(q('.hero-engine .engine-core'), { y: 26, duration: 0.6, ease: 'back.out(2)' }, 1.2)
    tl.from(q('.engine-glow'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', duration: 0.6 }, 1.25)
    // structured output to agents
    AGENTS.forEach((a, i) => {
      const chip = q(`.chip-out-${a.id}`)
      tl.fromTo(chip, { x: 0, y: 0, opacity: 0 }, { opacity: 1, duration: 0.1 }, 1.9 + i * 0.1)
        .to(chip, { x: a.x - ENGINE.x, y: a.y - 20 - (ENGINE.y - 70), duration: 0.8, ease: 'power1.inOut' }, 1.95 + i * 0.1)
        .to(chip, { opacity: 0, duration: 0.1 }, 2.75 + i * 0.1)
      tl.from(q(`.agent-${a.id}`), { opacity: 0.3, filter: 'saturate(0)', duration: 0.4 }, 2.6 + i * 0.1)
    })
    tl.from(q('.links-out'), { opacity: 0, duration: 0.5 }, 1.9)
    tl.from(q('.links-rec'), { opacity: 0, duration: 0.4 }, 3.1)
    tl.from(q('.hero-rec'), { y: 50, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, 3.2)
    tl.from(q('.hero-rec-label'), { opacity: 0, x: -10, duration: 0.5 }, 3.6)
    tl.to({}, { duration: 0.6 })
  }

  const hov = hover ? inputByKind(hover) : null
  const hovPos = hover ? INPUTS.find((i) => i.kind === hover)! : null

  return (
    <Screen hold={0.7} build={build} className="hero" label="Chapter 01 hero">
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
          <div className="scroll-cue" aria-hidden>
            <span>Scroll to explore</span>
            <span className="cue-line"><i /></span>
            <ArrowRight size={16} />
          </div>
        </div>

        <div className="scene hero-scene">
          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} role="img" aria-label="Fragmented supplier inputs flow into the Superlinked SIE engine, then to four procurement agents, producing a recommendation">
            <IsoDefs id="h" />
            <g transform="translate(560 60)"><FloorGrid size={720} step={60} x={-120} y={-120} /></g>

            {/* links */}
            <g className="links-in" stroke={palette.slate} strokeOpacity={0.25} strokeDasharray="3 6" fill="none">
              {INPUTS.map((i) => <path key={i.kind} id={`hp-${i.kind}`} d={curve({ x: i.cx, y: i.cy }, ENGINE_IN)} />)}
            </g>
            <g className="links-out" stroke={palette.blue} strokeOpacity={0.5} strokeDasharray="4 5" fill="none">
              {AGENTS.map((a) => <path key={a.id} id={`ho-${a.id}`} d={curve({ x: ENGINE.x + 80, y: ENGINE.y - 70 }, { x: a.x - 40, y: a.y - 20 })} />)}
            </g>
            <g className="links-rec" stroke={palette.mint} strokeWidth={1.5} strokeOpacity={0.9} strokeDasharray="4 5" fill="none">
              {AGENTS.map((a) => <path key={a.id} id={`hr-${a.id}`} d={curve({ x: a.x, y: a.y + 30 }, { x: REC.x + 10, y: REC.y + 10 })} />)}
            </g>

            {/* inputs */}
            <g className="inputs-dim" style={{ opacity: 0.82 }}>
              {INPUTS.map((inp) => {
                const data = inputByKind(inp.kind)
                return (
                  <g
                    key={inp.kind}
                    transform={`translate(${inp.x} ${inp.y})`}
                    className={`hot ${hover === inp.kind ? 'is-hover' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${data.label}: ${data.hover}`}
                    onMouseEnter={() => setHover(inp.kind)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(inp.kind)}
                    onBlur={() => setHover(null)}
                  >
                    <Shadow w={60} d={80} spread={4} opacity={0.08} />
                    <InputObject kind={inp.kind} />
                    <text x={0} y={-18} textAnchor="middle" className="svg-label small">{data.label}</text>
                  </g>
                )
              })}
            </g>

            {/* engine */}
            <g transform={`translate(${ENGINE.x} ${ENGINE.y})`} className="hero-engine">
              <ellipse className="engine-glow" cx={0} cy={-70} rx={120} ry={60} fill={palette.coral} opacity={0.12} filter="url(#soft)" />
              <Engine />
            </g>

            {/* agents */}
            {AGENTS.map((a) => (
              <g key={a.id} transform={`translate(${a.x} ${a.y})`} className={`sat agent-${a.id}`}>
                <AgentStation label={a.label} />
              </g>
            ))}

            {/* recommendation */}
            <g transform={`translate(${REC.x} ${REC.y})`}>
              <g className="hero-rec">
                <Shadow w={50} d={78} spread={5} />
                <Receipt t="mint" />
              </g>
              <g className="hero-rec-label">
                <text x={-30} y={30} textAnchor="end" className="svg-label strong">Evidence-backed recommendation</text>
                <text x={-30} y={50} textAnchor="end" className="svg-label muted">Human approval required</text>
              </g>
            </g>

            {/* travelling chips */}
            {INPUTS.map((i) => (
              <g key={i.kind} transform={`translate(${i.cx} ${i.cy})`}>
                <g className={`chip chip-in-${i.kind}`}><polygon points="0,-7 12,0 0,7 -12,0" fill={i.color} stroke={palette.ink} strokeOpacity={0.2} /></g>
              </g>
            ))}
            {AGENTS.map((a) => (
              <g key={a.id} transform={`translate(${ENGINE.x} ${ENGINE.y - 70})`}>
                <g className={`chip chip-out-${a.id}`}><polygon points="0,-7 12,0 0,7 -12,0" fill={palette.mint} stroke={palette.ink} strokeOpacity={0.2} /></g>
              </g>
            ))}

            {!reducedMotion && (
              <g className="ambient">
                {INPUTS.map((i, k) => <Packet key={i.kind} path={curve({ x: i.cx, y: i.cy }, ENGINE_IN)} color={palette.coral} dur={3.4} delay={k * 0.55} r={3} />)}
                {AGENTS.map((a, k) => <Packet key={a.id} path={curve({ x: ENGINE.x + 80, y: ENGINE.y - 70 }, { x: a.x - 40, y: a.y - 20 })} color={palette.blue} dur={2.6} delay={k * 0.4} r={3} />)}
              </g>
            )}
          </svg>

          {hov && hovPos && (
            <div className="tip" style={{ left: `${(hovPos.x / VB.w) * 100}%`, top: `${((hovPos.y + 90) / VB.h) * 100}%` }} role="tooltip">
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
