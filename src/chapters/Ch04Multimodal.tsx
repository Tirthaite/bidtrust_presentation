import { useState, type ReactNode } from 'react'
import { FileText, Sheet as SheetIcon, MessageCircle, Mic, ScanLine } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, Expand, ModeText } from '../components/ui'
import { JsonView } from '../components/JsonView'
import { FitSvg, IsoScene, IsoDefs, Packet, Flow, Pill, Note, Scanner, VoiceDevice, TranscriptCard, Phone, PdfQuote, Spreadsheet, ModelModule, SemanticEngine, Reranker, palette, type TokenKind } from '../components/isometric'
import { inputs, inputByKind, rerankCandidates, semanticPoints, type InputKind } from '../data/demo'
import { models } from '../data/models'
import { benchmarkById } from '../data/benchmarks'
import { useStore } from '../state/store'

/* ── Screen A: exploded multimodal architecture ───────────────────────── */

type Lane = { kind: InputKind; y: number; obj: ReactNode; token: TokenKind; module: { x: number; y: number; kind: string; title: string; sub: string; tone: string; owner: 'sie' | 'local' } | null; color: string }

const LANES: Lane[] = [
  { kind: 'scan', y: 112, obj: <Scanner w={84} d={70} />, token: 'text', module: { x: 380, y: 112, kind: 'ocr', title: 'LightOnOCR', sub: 'SIE · model 01', tone: 'coral', owner: 'sie' }, color: palette.coral },
  { kind: 'voice', y: 232, obj: <VoiceDevice w={80} d={56} />, token: 'audio', module: { x: 380, y: 232, kind: 'whisper', title: 'Whisper', sub: 'SIE · model 02', tone: 'violet', owner: 'sie' }, color: palette.coral },
  { kind: 'whatsapp', y: 352, obj: <Phone w={40} d={72} />, token: 'text', module: null, color: palette.coral },
  { kind: 'pdf', y: 472, obj: <PdfQuote w={54} d={70} />, token: 'doc', module: { x: 380, y: 472, kind: 'pdf', title: 'PDF text', sub: 'text layer', tone: 'neutral', owner: 'local' }, color: palette.coral },
  { kind: 'excel', y: 592, obj: <Spreadsheet w={64} d={60} />, token: 'record', module: { x: 380, y: 592, kind: 'parser', title: 'Local parser', sub: 'BidTrust · Python', tone: 'blue', owner: 'local' }, color: palette.blue },
]
const QWEN = { x: 650, y: 300 }
const BGE = { x: 850, y: 410 }
const RR = { x: 1010, y: 300 }
const OUT = { x: 1080, y: 520 }
const MOD_W = 64

const lanePath = (l: Lane) => {
  const sx = 140
  if (l.kind === 'excel') return `M ${sx} ${l.y} L ${l.module!.x - MOD_W} ${l.y} M ${l.module!.x + MOD_W} ${l.y} C ${l.module!.x + 220} ${l.y}, ${BGE.x - 180} ${BGE.y + 40}, ${BGE.x - 72} ${BGE.y + 6}`
  const pre = l.module ? `M ${sx} ${l.y} L ${l.module.x - MOD_W} ${l.y} M ${l.module.x + MOD_W} ${l.y}` : `M ${sx} ${l.y}`
  return `${pre} C ${QWEN.x - 150} ${l.y}, ${QWEN.x - 160} ${QWEN.y + 20}, ${QWEN.x - 74} ${QWEN.y + 20}`
}
/** Continuous path for packets (no gaps across modules). */
const packetPath = (l: Lane) => lanePath(l).replace(/ M /g, ' L ')

export function Ch04Multimodal() {
  const { reducedMotion } = useStore()
  const build: Build = (tl, q) => {
    tl.from(q('.ch4-copy > *'), { opacity: 0, y: 14, stagger: 0.08, duration: 0.4 }, 0)
    tl.from(q('.mm-input'), { opacity: 0, x: -40, stagger: 0.12, duration: 0.5 }, 0.2)
    tl.from(q('.mm-lane'), { opacity: 0.2, stagger: 0.15, duration: 0.8 }, 0.6)
    tl.from(q('.mm-mod'), { opacity: 0.5, y: 14, stagger: 0.15, duration: 0.5 }, 1.0)
    tl.from(q('.mm-qwen'), { opacity: 0.5, y: 16, duration: 0.6 }, 1.9)
    tl.from(q('.mm-sem'), { opacity: 0.2, duration: 0.6 }, 2.3)
    tl.from(q('.mm-clar'), { opacity: 0, y: 8, duration: 0.4 }, 2.4)
    tl.from(q('.mm-bge'), { opacity: 0.5, y: 12, duration: 0.5 }, 2.6)
    tl.from(q('.mm-rr'), { opacity: 0.5, y: 12, duration: 0.5 }, 2.9)
    tl.from(q('.mm-out'), { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, 3.2)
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
            <IsoScene w={1220} h={680} gridOrigin={[QWEN.x, QWEN.y]} camera="ch4" label="Five input formats follow separate processing paths through LightOnOCR, Whisper, a PDF text layer and a local spreadsheet parser, converging in Qwen extraction, BGE-M3 matching and Qwen3 Reranker to produce a structured quotation">
              {LANES.map((l) => (
                <g key={l.kind} className="mm-lane"><Flow d={lanePath(l)} state={l.module?.owner === 'local' ? 'idle' : 'active'} color={l.color} /></g>
              ))}
              <g className="mm-sem">
                <Flow d={`M ${QWEN.x + 70} ${QWEN.y + 30} C ${QWEN.x + 150} ${QWEN.y + 40}, ${BGE.x - 140} ${BGE.y}, ${BGE.x - 72} ${BGE.y}`} state="active" color={palette.violet} />
                <Flow d={`M ${BGE.x + 70} ${BGE.y - 20} C ${BGE.x + 110} ${BGE.y - 60}, ${RR.x - 120} ${RR.y + 40}, ${RR.x - 84} ${RR.y + 20}`} state="active" color={palette.violet} />
                <Flow d={`M ${RR.x + 40} ${RR.y + 76} C ${RR.x + 50} ${RR.y + 140}, ${OUT.x} ${OUT.y - 80}, ${OUT.x} ${OUT.y - 30}`} state="done" />
                <Flow d={`M ${QWEN.x} ${QWEN.y - 74} C ${QWEN.x} ${QWEN.y - 130}, ${QWEN.x + 80} ${QWEN.y - 150}, ${QWEN.x + 130} ${QWEN.y - 150}`} state="conditional" />
              </g>

              {LANES.map((l) => (
                <g key={l.kind} data-focus={`ch4-lane-${l.kind}`}>
                  <g transform={`translate(84 ${l.y - 10})`}><g className="mm-input">
                    <g transform="scale(0.9)">{l.obj}</g>
                    <Pill x={-6} y={-66} text={inputByKind(l.kind).label} tone="paper" size={10} />
                  </g></g>
                  {l.module && (
                    <g transform={`translate(${l.module.x} ${l.module.y + 10})`}><g className="mm-mod">
                      <ModelModule kind={l.module.kind} title={l.module.title} t={l.module.tone} size={74} h={28} />
                      <g className="mm-tag"><Pill x={0} y={-66} text={l.module.owner === 'sie' ? 'Superlinked SIE' : 'BidTrust local'} tone={l.module.owner === 'sie' ? 'coral' : 'blue'} size={9.5} /></g>
                    </g></g>
                  )}
                </g>
              ))}

              <g transform={`translate(${QWEN.x} ${QWEN.y + 30})`} data-focus="ch4-qwen"><g className="mm-qwen">
                <ellipse cx={0} cy={-30} rx={120} ry={60} fill="url(#iso-glow)" />
                <ModelModule kind="qwen" title="Qwen" sub="structured extraction" t="coral" size={120} h={50} active />
                <g className="mm-tag"><Pill x={0} y={-124} text="model 03 · Superlinked SIE" tone="coral" size={10} /></g>
              </g></g>
              <g className="mm-clar"><Pill x={QWEN.x + 210} y={QWEN.y - 150} text="missing size → RFI clarification" tone="amber" dot size={10} /></g>

              <g transform={`translate(${BGE.x} ${BGE.y})`} data-focus="ch4-bge"><g className="mm-bge">
                <SemanticEngine size={100} />
                <Pill x={0} y={92} text="bge-m3 · semantic match" tone="violet" size={10} />
              </g></g>
              <g transform={`translate(${RR.x} ${RR.y})`} data-focus="ch4-rerank"><g className="mm-rr">
                <g transform="scale(0.72)"><Reranker items={rerankCandidates.map((c) => ({ id: c.id, label: c.label }))} order={[...rerankCandidates].sort((a, b) => a.after - b.after).map((c) => c.id)} /></g>
                <Pill x={0} y={-96} text="qwen3-reranker" tone="violet" size={10} />
              </g></g>
              <g transform={`translate(${OUT.x - 110} ${OUT.y - 20})`} data-focus="ch4-out"><g className="mm-out">
                <Note x={0} y={0} w={220} title="structured quotation" tone="mint" hl={1} lines={Object.entries(inputByKind('pdf').extracted).slice(0, 5).map(([k, v]) => `${k}: ${String(v)}`.slice(0, 28))} />
              </g></g>
              {!reducedMotion && <g className="ambient">{LANES.map((l, i) => <Packet key={l.kind} path={packetPath(l)} kind={l.token} dur={3.4} delay={i * 0.6} scale={0.85} />)}</g>}
            </IsoScene>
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
            <FitSvg viewBox="-150 -40 300 200" className="spec-ill" aria-label="Scanned quotation with detected text regions">
              <IsoDefs />
              <g transform="translate(0 50) scale(1.35)"><Scanner w={96} d={84} /></g>
            </FitSvg>
            <pre className="mono spec-out">{['FRLS Cu cable 4 sqmm', '100 mtr', '@ Rs 112/- per mtr', 'GST 18% extra'].map((l) => <span key={l} className="ocr-line">{l}{'\n'}</span>)}</pre>
            <p>LightOnOCR lets BidTrust process scanned quotations, photographs and documents that would otherwise need manual transcription.</p>
          </article>

          <article className="specimen sie">
            <header><span className="mono idx">02</span><span className="mono code">whisper-large-v3-turbo</span><span className="owner coral">SIE</span></header>
            <FitSvg viewBox="-150 -60 300 200" className="spec-ill" aria-label="Supplier voice recording waveform">
              <IsoDefs />
              <g transform="translate(-40 70) scale(1.1)"><VoiceDevice /></g>
              <g transform="translate(80 70)"><TranscriptCard /></g>
            </FitSvg>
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
            <FitSvg viewBox="-150 -40 300 170" className="spec-ill" aria-label="Spreadsheet parsed locally">
              <IsoDefs />
              <g transform="translate(0 60) scale(1.4)"><Spreadsheet /></g>
            </FitSvg>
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
              <button key={i.kind} type="button" role="radio" data-cue={`ch4-pg-${i.kind}`} aria-checked={kind === i.kind} className={kind === i.kind ? 'on' : ''} onClick={() => setKind(i.kind)}>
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
