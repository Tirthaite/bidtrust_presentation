import { useState, type ReactNode } from 'react'
import { FileText, Sheet as SheetIcon, MessageCircle, Mic, ScanLine } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, Expand, ModeText } from '../components/ui'
import { JsonView } from '../components/JsonView'
import { Box, ChatObj, IsoDefs, Packet, PdfObj, Receipt, ScanObj, Shadow, SpreadsheetObj, WaveObj, palette, topPlane, Cylinder } from '../iso/iso'
import { inputs, inputByKind, rerankCandidates, semanticPoints, type InputKind } from '../data/demo'
import { models } from '../data/models'
import { benchmarkById } from '../data/benchmarks'
import { useStore } from '../state/store'

/* ── Screen A: exploded multimodal architecture ───────────────────────── */

type Lane = { kind: InputKind; y: number; obj: ReactNode; module: { x: number; y: number; label: string; code: string; tone: string; owner: 'sie' | 'local' } | null; color: string }

const LANES: Lane[] = [
  { kind: 'scan', y: 110, obj: <ScanObj />, module: { x: 360, y: 110, label: 'Model 01', code: 'lightonocr', tone: 'coral', owner: 'sie' }, color: palette.coral },
  { kind: 'voice', y: 230, obj: <WaveObj animated />, module: { x: 360, y: 230, label: 'Model 02', code: 'whisper-large-v3-turbo', tone: 'coral', owner: 'sie' }, color: palette.coral },
  { kind: 'whatsapp', y: 350, obj: <ChatObj />, module: null, color: palette.coral },
  { kind: 'pdf', y: 470, obj: <PdfObj />, module: { x: 360, y: 470, label: 'Text layer', code: 'pdf-text', tone: 'neutral', owner: 'local' }, color: palette.coral },
  { kind: 'excel', y: 590, obj: <SpreadsheetObj />, module: { x: 360, y: 590, label: 'Local parser', code: 'python · openpyxl/pandas', tone: 'blue', owner: 'local' }, color: palette.blue },
]
const QWEN = { x: 620, y: 300 }
const BGE = { x: 830, y: 390 }
const RR = { x: 990, y: 470 }
const OUT = { x: 1120, y: 545 }

const lanePath = (l: Lane) => {
  const sx = 150
  if (l.kind === 'excel') return `M ${sx} ${l.y} L ${l.module!.x} ${l.y} C ${l.module!.x + 200} ${l.y}, ${BGE.x - 160} ${BGE.y + 40}, ${BGE.x - 50} ${BGE.y}`
  const mid = l.module ? `L ${l.module.x} ${l.y}` : ''
  return `M ${sx} ${l.y} ${mid} C ${QWEN.x - 140} ${l.y}, ${QWEN.x - 140} ${QWEN.y}, ${QWEN.x - 60} ${QWEN.y}`
}

function Module({ tone, w = 70, h = 34 }: { tone: string; w?: number; h?: number }) {
  return (
    <g>
      <Shadow x={-w / 2} y={-w / 2} w={w} d={w} spread={5} />
      <Box x={-w / 2} y={-w / 2} w={w} d={w} h={h} t={tone} />
      <Box x={-w / 4} y={-w / 4} w={w / 2} d={w / 2} h={8} z={h} t={tone} topFill="#ffffff" />
    </g>
  )
}

export function Ch04Multimodal() {
  const { reducedMotion } = useStore()
  const build: Build = (tl, q) => {
    tl.from(q('.ch4-copy > *'), { opacity: 0, y: 14, stagger: 0.08, duration: 0.4 }, 0)
    tl.from(q('.mm-input'), { opacity: 0, x: -40, stagger: 0.12, duration: 0.5 }, 0.2)
    tl.from(q('.mm-lane'), { strokeDashoffset: 900, stagger: 0.15, duration: 1.2, ease: 'none' }, 0.6)
    tl.from(q('.mm-mod'), { opacity: 0.25, filter: 'saturate(0)', y: 14, stagger: 0.15, duration: 0.5 }, 1.0)
    tl.from(q('.mm-qwen'), { opacity: 0.25, filter: 'saturate(0)', scale: 0.9, transformOrigin: '50% 50%', duration: 0.6 }, 1.9)
    tl.from(q('.mm-sem'), { strokeDashoffset: 400, duration: 0.6, ease: 'none' }, 2.3)
    tl.from(q('.mm-bge'), { opacity: 0.25, filter: 'saturate(0)', duration: 0.5 }, 2.6)
    tl.from(q('.mm-rr'), { opacity: 0.25, filter: 'saturate(0)', duration: 0.5 }, 2.9)
    tl.from(q('.mm-out'), { opacity: 0, y: 30, duration: 0.6, ease: 'back.out(1.6)' }, 3.2)
    tl.from(q('.mm-tag'), { opacity: 0, stagger: 0.05, duration: 0.3 }, 1.2)
    tl.to({}, { duration: 0.5 })
  }

  return (
    <>
      <Screen hold={0.8} build={build} className="ch4a" label="Chapter 04 multimodal architecture">
        <div className="ch-layout two-col wide-scene">
          <div className="ch-copy ch4-copy">
            <ChapterHead n="04" kicker="Superlinked SIE: multimodal intelligence" title={<>Every supplier. Every format. <em>One intelligence layer.</em></>} />
            <ModeText
              className="body"
              business="Suppliers send scans, voice notes, chats, PDFs and spreadsheets. Each format takes its own path, and all of them end as the same structured quotation."
              engineering="Scans go through LightOnOCR and audio through Whisper Large V3 Turbo, both served on Superlinked SIE. Qwen extracts structured fields. Spreadsheets are parsed locally in Python. Item names are then matched with BGE-M3 retrieval and Qwen3 Reranker."
            />
            <div className="legend-row">
              <span><i className="sw coral" />Superlinked SIE</span>
              <span><i className="sw blue" />BidTrust local processing</span>
              <span><i className="sw violet" />Semantic matching</span>
              <span><i className="sw mint" />Structured output</span>
            </div>
          </div>
          <div className="scene">
            <svg viewBox="0 0 1220 680" role="img" aria-label="Five input formats follow separate processing paths through LightOnOCR, Whisper, a PDF text layer and a local spreadsheet parser, converging in Qwen extraction, BGE-M3 matching and Qwen3 Reranker to produce a structured quotation">
              <IsoDefs id="m" />
              {LANES.map((l) => (
                <path key={l.kind} className="mm-lane" d={lanePath(l)} fill="none" stroke={l.color} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="900" strokeDashoffset={0} />
              ))}
              <path className="mm-sem" d={`M ${QWEN.x + 60} ${QWEN.y} C ${QWEN.x + 140} ${QWEN.y}, ${BGE.x - 120} ${BGE.y}, ${BGE.x - 50} ${BGE.y} M ${BGE.x + 50} ${BGE.y} L ${RR.x - 50} ${RR.y - 10} M ${RR.x + 50} ${RR.y} L ${OUT.x - 20} ${OUT.y - 20}`} fill="none" stroke={palette.violet} strokeWidth={2.5} strokeDasharray="400" strokeDashoffset={0} />

              {LANES.map((l) => (
                <g key={l.kind}>
                  <g transform={`translate(80 ${l.y - 30})`} className="mm-input">
                    {l.obj}
                    <text x={0} y={-14} textAnchor="middle" className="svg-label small">{inputByKind(l.kind).label}</text>
                  </g>
                  {l.module && (
                    <g transform={`translate(${l.module.x} ${l.module.y - 10})`} className="mm-mod sat">
                      <Module tone={l.module.tone} />
                      <text x={0} y={52} textAnchor="middle" className="svg-label tiny mono">{l.module.code}</text>
                      <g className="mm-tag">
                        <rect x={-42} y={-80} width={84} height={18} rx={9} fill={l.module.owner === 'sie' ? palette.coral : '#fff'} stroke={l.module.owner === 'sie' ? 'none' : palette.blue} />
                        <text x={0} y={-67} textAnchor="middle" className={`svg-label tiny ${l.module.owner === 'sie' ? 'on-dark' : ''}`}>{l.module.owner === 'sie' ? l.module.label + ' · SIE' : l.module.label}</text>
                      </g>
                    </g>
                  )}
                </g>
              ))}

              <g transform={`translate(${QWEN.x} ${QWEN.y})`} className="mm-qwen sat">
                <ellipse cx={0} cy={-30} rx={110} ry={50} fill={palette.coral} opacity={0.1} filter="url(#soft)" />
                <Module tone="coral" w={110} h={46} />
                <text x={0} y={70} textAnchor="middle" className="svg-label strong">Structured extraction</text>
                <text x={0} y={88} textAnchor="middle" className="svg-label tiny mono">Model 03 · qwen · SIE</text>
              </g>
              <g transform={`translate(${BGE.x} ${BGE.y})`} className="mm-bge sat">
                <Module tone="violet" w={80} h={30} />
                <g transform={topPlane(-40, -40, 30)}>{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={14 + (i % 3) * 26} cy={14 + Math.floor(i / 3) * 26} r={4} fill={palette.ink} opacity={0.35} />)}</g>
                <text x={0} y={58} textAnchor="middle" className="svg-label tiny mono">Model 04 · bge-m3 · SIE</text>
              </g>
              <g transform={`translate(${RR.x} ${RR.y})`} className="mm-rr sat">
                <Module tone="violet" w={70} h={30} />
                {[0, 1, 2].map((i) => <Box key={i} x={-20} y={-24 + i * 16} z={38} w={40 - i * 10} d={10} h={4} t="violet" />)}
                <text x={0} y={56} textAnchor="middle" className="svg-label tiny mono">Model 05 · qwen3-reranker · SIE</text>
              </g>
              <g transform={`translate(${OUT.x} ${OUT.y})`} className="mm-out">
                <Shadow w={50} d={78} spread={5} />
                <Receipt t="mint" />
                <text x={10} y={84} textAnchor="middle" className="svg-label strong">Structured quotation</text>
              </g>
              {!reducedMotion && LANES.map((l, i) => <Packet key={l.kind} path={lanePath(l)} color={l.color} dur={3.2} delay={i * 0.6} r={3.5} />)}
            </svg>
          </div>
        </div>
      </Screen>

      <ModelSpecimens />
      <SemanticAndBenchmark />
      <InputPlayground />
    </>
  )
}

/* ── Screen B: model specimens ────────────────────────────────────────── */

function ModelSpecimens() {
  const build: Build = (tl, q) => {
    tl.from(q('.specimen'), { opacity: 0, y: 30, stagger: 0.2, duration: 0.6 }, 0)
    tl.from(q('.ocr-box'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.3 }, 0.5)
    tl.from(q('.ocr-line'), { opacity: 0, x: -8, stagger: 0.08, duration: 0.3 }, 0.9)
    tl.from(q('.tx-line'), { opacity: 0, x: -8, stagger: 0.15, duration: 0.3 }, 0.9)
    tl.from(q('.field-row'), { opacity: 0, x: 10, stagger: 0.06, duration: 0.25 }, 1.1)
    tl.from(q('.xl-row'), { opacity: 0, y: 6, stagger: 0.08, duration: 0.25 }, 1.2)
  }
  const wa = inputByKind('whatsapp')
  const pdf = inputByKind('pdf')
  return (
    <Screen width={1.25} build={build} className="ch4b" label="Chapter 04 model specimens">
      <div className="ch-layout">
        <div className="section-head">
          <div className="kicker"><span className="kicker-n">04</span><span>The models, one by one</span></div>
          <h3 className="subhead">What each Superlinked model does to a supplier input.</h3>
        </div>
        <div className="specimens">
          <article className="specimen sie">
            <header><span className="mono idx">01</span><span className="mono code">lightonocr</span><span className="owner coral">SIE</span></header>
            <svg viewBox="-150 -40 300 200" className="spec-ill" aria-label="Scanned quotation with detected text regions">
              <IsoDefs id="o" />
              <g transform="translate(-10 0)">
                <Box x={-10} y={0} w={110} d={140} h={3} t="sand" />
                <g transform={topPlane(-10, 0, 3)}>
                  {[10, 32, 50, 68, 86].map((y, i) => <rect key={i} x={10} y={y} width={i === 0 ? 50 : 86 - (i % 2) * 20} height={5} fill="#202536" opacity={0.25} />)}
                  {[6, 28, 46, 64, 82].map((y, i) => <rect key={'b' + i} className="ocr-box" x={6} y={y} width={i === 0 ? 58 : 94 - (i % 2) * 20} height={13} fill="none" stroke={palette.coral} strokeWidth={1.5} strokeDasharray="3 2" />)}
                  <circle cx={80} cy={118} r={12} fill="none" stroke={palette.coral} opacity={0.6} strokeWidth={2} />
                </g>
              </g>
            </svg>
            <pre className="mono spec-out">{['FRLS Cu cable 4 sqmm', '100 mtr', '@ Rs 112/- per mtr', 'GST 18% extra'].map((l) => <span key={l} className="ocr-line">{l}{'\n'}</span>)}</pre>
            <p>LightOnOCR lets BidTrust process scanned quotations, photographs and documents that would otherwise need manual transcription.</p>
          </article>

          <article className="specimen sie">
            <header><span className="mono idx">02</span><span className="mono code">whisper-large-v3-turbo</span><span className="owner coral">SIE</span></header>
            <svg viewBox="-150 -60 300 200" className="spec-ill" aria-label="Supplier voice recording waveform">
              <IsoDefs id="w" />
              <g transform="translate(-40 20)"><WaveObj animated /></g>
              <g transform="translate(70 10)"><Cylinder r={14} h={40} t="coral" rings={2} /></g>
            </svg>
            <div className="transcript">
              <p className="tx-line"><span className="mono lang">HI/EN</span>"Namaste sir, hum 100 metre 4 sq mm FRLS cable ₹85 per metre mein de sakte hain, GST alag se."</p>
            </div>
            <p>Whisper turns supplier voice notes into text so they can be extracted like any written quotation.</p>
            <EvidenceTag id="illustrative-inputs" label="English · Hindi · Hinglish support pending verification" />
          </article>

          <article className="specimen sie">
            <header><span className="mono idx">03</span><span className="mono code">qwen</span><span className="owner coral">SIE</span></header>
            <div className="chat-bubble">{pdf.preview.split('\n').slice(1, 3).join(' · ')}</div>
            <div className="fields">
              {Object.entries(pdf.extracted).map(([k, v]) => (
                <div className="field-row" key={k}><span className="mono k">{k}</span><span className="mono v">{String(v)}</span></div>
              ))}
            </div>
            <p>Qwen turns unstructured supplier text into fields: supplier, product, quantity, unit price, GST and terms. It also flags what is missing, as in “{wa.preview}”.</p>
            <EvidenceTag id="illustrative-inputs" label="Illustrative schema" />
          </article>

          <article className="specimen local">
            <header><span className="mono idx">··</span><span className="mono code">python parser</span><span className="owner blue">BidTrust</span></header>
            <svg viewBox="-150 -40 300 170" className="spec-ill" aria-label="Spreadsheet parsed locally">
              <IsoDefs id="x" />
              <g transform="translate(-20 0) scale(1.4)"><SpreadsheetObj /></g>
            </svg>
            <div className="xl">
              {['Item | Qty | Unit | Rate', '4mm FR cable LS | 100 | mtr | 125', 'GST | | | 18%'].map((r) => <div key={r} className="xl-row mono">{r}</div>)}
            </div>
            <p>Excel files are parsed locally in Python before normalization and matching. This step is BidTrust code, not a Superlinked model.</p>
          </article>
        </div>
      </div>
    </Screen>
  )
}

/* ── Screen C: semantic space, reranker, benchmark ───────────────────── */

function SemanticAndBenchmark() {
  const [focus, setFocus] = useState<string>('q2')
  const build: Build = (tl, q) => {
    tl.from(q('.sem-col, .rr-col, .bench-col'), { opacity: 0, y: 30, stagger: 0.2, duration: 0.6 }, 0)
    semanticPoints.filter((p) => p.kind === 'query').forEach((p, i) => {
      tl.from(q(`.sp-${p.id}`), { x: (p.x - p.tx!) * 460, y: (p.y - p.ty!) * 300, duration: 1.2, ease: 'power2.inOut' }, 0.5 + i * 0.15)
    })
    tl.from(q('.sp-link'), { opacity: 0, duration: 0.4 }, 1.7)
    rerankCandidates.forEach((c) => {
      tl.from(q(`.rr-${c.id}`), { y: (c.before - c.after) * 52, duration: 0.8, ease: 'power2.inOut' }, 1.3)
    })
    tl.from(q('.rr-score'), { scaleX: 0, transformOrigin: 'left center', duration: 0.5 }, 2.0)
    tl.from(q('.bench-bar i'), { scaleX: 0, transformOrigin: 'left center', stagger: 0.25, duration: 0.8 }, 1.0)
  }
  const cat = semanticPoints.find((p) => p.id === 'cat')!
  const f = semanticPoints.find((p) => p.id === focus)!
  const bars = ['match-exact', 'match-sie-original', 'match-sie-optimized'].map((id) => benchmarkById(id)!)
  return (
    <Screen width={1.15} build={build} className="ch4c" label="Chapter 04 semantic matching and benchmark">
      <div className="ch-layout three">
        <div className="sem-col">
          <div className="kicker"><span className="kicker-n">04</span><span className="mono">bge-m3</span></div>
          <h3 className="subhead">Different words, same item.</h3>
          <p className="body small-body">BGE-M3 places descriptions with similar meaning close together, so inconsistent supplier names land near the right catalogue entry.</p>
          <div className="sem-plot">
            <svg viewBox="0 0 460 300" role="img" aria-label="Conceptual semantic space: supplier descriptions move toward the 4 sq mm FRLS cable catalogue entry">
              <rect x={0} y={0} width={460} height={300} rx={16} fill={palette.violet} opacity={0.12} />
              <circle cx={cat.x * 460} cy={cat.y * 300} r={56} fill={palette.violet} opacity={0.18} />
              {semanticPoints.filter((p) => p.kind === 'query').map((p) => (
                <line key={p.id} className="sp-link" x1={p.tx! * 460} y1={p.ty! * 300} x2={cat.x * 460} y2={cat.y * 300} stroke={palette.violet} strokeWidth={p.id === focus ? 2.5 : 1} strokeDasharray="3 3" />
              ))}
              {semanticPoints.filter((p) => p.kind === 'catalogue').map((p) => (
                <g key={p.id} transform={`translate(${p.x * 460} ${p.y * 300})`}>
                  <rect x={-6} y={-6} width={12} height={12} rx={2} fill={p.id === 'cat' ? palette.violet : '#fff'} stroke={palette.violet} strokeWidth={1.5} />
                  <text x={10} y={4} className="svg-label tiny">{p.label}</text>
                </g>
              ))}
              {semanticPoints.filter((p) => p.kind === 'query').map((p) => (
                <g key={p.id} transform={`translate(${p.tx! * 460} ${p.ty! * 300})`}>
                  <g className={`sp-${p.id} hot`} role="button" tabIndex={0} aria-label={`Supplier wording: ${p.label}`} onClick={() => setFocus(p.id)} onKeyDown={(e) => e.key === 'Enter' && setFocus(p.id)}>
                    <circle r={p.id === focus ? 8 : 6} fill={p.id === focus ? palette.coral : palette.ink} />
                    <text x={-10} y={-12} textAnchor="end" className="svg-label tiny strong">“{p.label}”</text>
                  </g>
                </g>
              ))}
            </svg>
          </div>
          <p className="small"><b>“{f.label}”</b> maps to the nearest catalogue entry <b>4 sq mm FRLS cable</b></p>
          <p className="small muted">Conceptual 2D view. Positions are illustrative, not projected embeddings.</p>
        </div>

        <div className="rr-col">
          <div className="kicker"><span className="kicker-n">05</span><span className="mono">qwen3-reranker</span></div>
          <h3 className="subhead">Then a closer read.</h3>
          <p className="body small-body">Retrieval returns several plausible candidates. The reranker scores each one against the query and moves the best match to the top before any decision uses it.</p>
          <div className="rr-query mono">query: “4mm flame-retardant cable”</div>
          <ol className="rr-list" style={{ height: rerankCandidates.length * 52 }}>
            {rerankCandidates.map((c) => (
              <li key={c.id} className={`rr-${c.id} rr-item ${c.score}`} style={{ top: (c.after - 1) * 52 }}>
                <span className="mono rr-rank">#{c.after}</span>
                <span className="rr-label">{c.label}</span>
                <span className="rr-meter"><i className="rr-score" /></span>
                <span className="rr-cat">{c.score}</span>
              </li>
            ))}
          </ol>
          <p className="small muted">Initial retrieval order shown first, then reranked. Relevance shown as categories, not model scores.</p>
        </div>

        <div className="bench-col">
          <div className="kicker"><span>Matching benchmark</span></div>
          <h3 className="subhead">15, then 28, then 39 of 40.</h3>
          <div className="bench">
            {bars.map((b, i) => (
              <div className={`bench-row r${i}`} key={b.id}>
                <div className="bench-lbl"><span>{b.title}</span><b className="mono">{b.numerator}/{b.denominator}</b></div>
                <div className="bench-bar"><i style={{ width: b.display }} /><span className="mono">{b.display}</span></div>
              </div>
            ))}
          </div>
          <p className="small">Held-out synthetic catalogue matching cases.</p>
          <EvidenceTag id="match-sie-optimized" />
          <Expand summary="Benchmark limitations">
            <ul className="plain small">
              <li>40 held-out synthetic supplier item names; the same 40 cases for all three methods.</li>
              <li>Synthetic naming variations, not production supplier data.</li>
              <li>The optimized pipeline adds Qwen3 Reranker to BGE-M3 retrieval.</li>
              <li>Figures pending reconciliation with the original test artifact.</li>
            </ul>
          </Expand>
        </div>
      </div>
    </Screen>
  )
}

/* ── Screen D: input playground ───────────────────────────────────────── */

const ICONS: Record<string, ReactNode> = {
  pdf: <FileText size={16} />, excel: <SheetIcon size={16} />, whatsapp: <MessageCircle size={16} />, voice: <Mic size={16} />, scan: <ScanLine size={16} />,
}

function InputPlayground() {
  const [kind, setKind] = useState<InputKind>('whatsapp')
  const ex = inputByKind(kind)
  const build: Build = (tl, q) => {
    tl.from(q('.pg > *'), { opacity: 0, y: 20, stagger: 0.12, duration: 0.5 }, 0)
  }
  return (
    <Screen width={1.05} build={build} className="ch4d" label="Chapter 04 input playground">
      <div className="ch-layout">
        <div className="section-head row">
          <div>
            <div className="kicker"><span className="kicker-n">04</span><span>Interactive input playground</span></div>
            <h3 className="subhead">Pick a format. Follow its path.</h3>
          </div>
          <div className="pg-picker" role="radiogroup" aria-label="Input format">
            {inputs.filter((i) => i.kind !== 'tender').map((i) => (
              <button key={i.kind} type="button" role="radio" aria-checked={kind === i.kind} className={kind === i.kind ? 'on' : ''} onClick={() => setKind(i.kind)}>
                {ICONS[i.kind]}{i.label}
              </button>
            ))}
          </div>
        </div>
        <div className="pg" key={kind}>
          <div className="pg-preview">
            <div className="pg-title mono">{ex.previewTitle}{ex.language && <span className="lang">{ex.language}</span>}</div>
            <pre className={`pg-doc ${kind}`}>{ex.preview}</pre>
          </div>
          <div className="pg-path">
            <div className="mono small muted">Processing path</div>
            <ol>
              {ex.path.map((p, i) => {
                const m = p.model ? models.find((x) => x.id === p.model) : null
                return (
                  <li key={i} className={p.owner}>
                    <span className="pg-step">{p.step}</span>
                    {m ? <span className="mono pg-model">{m.code}</span> : <span className="mono pg-model local">BidTrust local</span>}
                  </li>
                )
              })}
            </ol>
            <p className="small">{ex.explanation}</p>
          </div>
          <div className="pg-out">
            <div className="mono small muted">Extracted output</div>
            <JsonView data={ex.extracted} />
            <EvidenceTag id="illustrative-inputs" label="Illustrative fixture, not a recorded output" />
          </div>
        </div>
      </div>
    </Screen>
  )
}
