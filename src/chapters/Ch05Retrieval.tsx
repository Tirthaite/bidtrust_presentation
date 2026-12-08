import { useEffect, useRef, useState } from 'react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, Expand, Segmented } from '../components/ui'
import { IsoScene, RoundBlock, Prism, Shadow, TenderBinder, ModelModule, ComplianceGate, Token, P, palette, topPlane, INK } from '../components/isometric'
import { stackLayers, type Owner } from '../data/models'
import { benchmarkById } from '../data/benchmarks'
import { useStore } from '../state/store'

const SW = 230
const SD = 150
const GAP = 80
const ORIGIN = { x: 300, y: 590 }
const N = stackLayers.length
const zOf = (i: number) => (N - 1 - i) * GAP

const LAYER_TONE: Record<string, string> = {
  ingest: 'neutral', embed: 'violet', hybrid: 'violet', rerank: 'violet', reason: 'slate', policy: 'blue', guard: 'coral', decision: 'mint',
}
const OWNER_LABEL: Record<Owner, string> = { superlinked: 'Superlinked SIE', bidtrust: 'BidTrust application', groq: 'Groq + SIE fallback', vapi: 'Vapi', infra: 'Infrastructure' }
const OWNER_CLASS: Record<Owner, string> = { superlinked: 'coral', bidtrust: 'blue', groq: 'slate', vapi: 'slate', infra: 'slate' }

function at(x: number, y: number, z: number) {
  const [a, b] = P(x, y, z)
  return `translate(${a} ${b})`
}

function LayerProps({ id, z }: { id: string; z: number }) {
  const cx = SW / 2
  const cy = SD / 2
  switch (id) {
    case 'ingest':
      return (
        <g>
          <g transform={at(56, cy, z)}><g transform="scale(0.7)"><TenderBinder w={86} d={110} h={30} /></g></g>
          {[0, 1, 2, 3, 4, 5].map((i) => <Prism key={i} className={`chunk chunk-${i}`} x={118 + (i % 3) * 30} y={26 + Math.floor(i / 3) * 52} z={z} w={24} d={40} h={4} t={i === 4 ? 'amber' : 'paper'} sw={1.4} />)}
        </g>
      )
    case 'embed':
      return (
        <g transform={topPlane(24, 16, z)}>
          {Array.from({ length: 24 }, (_, i) => <circle key={i} className="vec-node" style={{ animationDelay: `${(i % 6) * 0.15}s` }} cx={10 + (i % 8) * 24} cy={14 + Math.floor(i / 8) * 40} r={5} fill={i % 5 === 0 ? palette.coral : '#fff'} stroke={INK} strokeWidth={1.3} />)}
        </g>
      )
    case 'hybrid':
      return (
        <g transform={topPlane(0, 0, z)}>
          <path d="M20 32 C90 32, 120 75, 192 75" stroke={palette.violet} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M20 32 C90 32, 120 75, 192 75" stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
          <path d="M20 118 C90 118, 120 75, 192 75" stroke={palette.blue} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="3 9" />
          <circle cx={200} cy={75} r={10} fill={palette.amber} stroke={INK} strokeWidth={1.6} />
          <text x={22} y={24} className="iso-mono" fontSize={10} fontWeight={700} fill={INK}>dense</text>
          <text x={22} y={140} className="iso-mono" fontSize={10} fontWeight={700} fill={INK}>sparse</text>
        </g>
      )
    case 'rerank':
      return <g>{[0, 1, 2, 3].map((i) => <Prism key={i} className={`rr-slab rr-slab-${i}`} x={36} y={20 + i * 28} z={z} w={156 - i * 26} d={18} h={8 + (3 - i) * 4} t={i === 0 ? 'mint' : 'paper'} sw={1.5} />)}</g>
    case 'reason':
      return <g transform={at(cx, cy, z)}><g transform="scale(0.62)"><ModelModule kind="reason" title="reasoning" t="slate" size={84} h={30} /></g></g>
    case 'policy':
      return <g transform={at(cx, cy, z)}><g transform="scale(0.62)"><ComplianceGate state="hold" policy={false} /></g></g>
    case 'guard':
      return <g transform={at(cx, cy, z)}><g transform="scale(0.62)"><ModelModule kind="guard" title="qwen3guard" t="mint" size={84} h={30} /></g></g>
    case 'decision':
      return (
        <g>
          <Prism x={cx - 40} y={cy - 30} z={z} w={80} d={60} h={6} t="mint" sw={1.6} />
          <g transform={topPlane(cx - 40, cy - 30, z + 6)}>
            {[0, 1, 2].map((i) => <rect key={i} x={8} y={10 + i * 12} width={52 - i * 10} height={4} rx={2} fill={INK} opacity={0.45} />)}
          </g>
          <g transform={at(cx + 30, cy, z + 26)}><Token kind="check" /></g>
        </g>
      )
  }
  return null
}

export function Ch05Retrieval() {
  const { mode, setMode } = useStore()
  const [active, setActive] = useState(0)
  const [pinned, setPinned] = useState(false)
  const pinnedRef = useRef(false)
  pinnedRef.current = pinned
  const lastRef = useRef(0)
  const explorerRef = useRef<HTMLElement>(null)
  useEffect(() => { explorerRef.current?.scrollTo({ top: 0 }) }, [active])

  const onProgress = (p: number) => {
    if (pinnedRef.current) return
    const idx = Math.max(0, Math.min(N - 1, Math.floor(((p - 0.25) / 0.7) * N)))
    if (idx !== lastRef.current) {
      lastRef.current = idx
      setActive(idx)
    }
  }
  const select = (i: number) => {
    setPinned(true)
    setActive(i)
  }

  const build: Build = (tl, q) => {
    tl.from(q('.ch5-copy > *'), { opacity: 0, y: 14, stagger: 0.08, duration: 0.4 }, 0)
    stackLayers.forEach((l, i) => {
      tl.from(q(`.slab-${l.id}`), { opacity: 0, y: -40 - i * 6, duration: 0.5, ease: 'power3.out' }, 0.2 + i * 0.12)
    })
    tl.from(q('.sie-spine > g'), { opacity: 0, x: -10, stagger: 0.06, duration: 0.3 }, 1.0)
    tl.from(q('.slab-lbl'), { opacity: 0, x: -10, stagger: 0.06, duration: 0.3 }, 1.0)
    // data packet descends through the stack
    const pk = q('.stack-packet')
    const centre = (i: number) => P(SW / 2, SD / 2, zOf(i) + 12)
    const last = centre(N - 1)
    const first = centre(0)
    tl.fromTo(pk, { x: first[0] - last[0], y: first[1] - last[1] - 40, opacity: 0 }, { y: first[1] - last[1], opacity: 1, duration: 0.3 }, 1.8)
    for (let i = 1; i < N; i++) {
      const c = centre(i)
      tl.to(pk, { x: c[0] - last[0], y: c[1] - last[1], duration: 0.5, ease: 'power1.inOut' }, 2.1 + (i - 1) * 0.6)
    }
    tl.to({}, { duration: 0.5 })
  }

  const layer = stackLayers[active]
  const eng = mode === 'engineering'

  return (
    <>
      <Screen hold={0.9} build={build} onProgress={onProgress} className="ch5a" label="Chapter 05 technical stack">
        <div className="ch-layout ch5-grid">
          <div className="ch-copy ch5-copy">
            <ChapterHead n="05" kicker="Superlinked SIE: retrieval, reasoning and trust" title={<>Intelligence that retrieves, <em>reasons and verifies.</em></>} />
            <p className="body">Follow one question through eight layers, from a 60-page tender to an evidence-backed recommendation. Select any layer to inspect it.</p>
            <div className="legend-row col">
              <span><i className="sw coral" />Served on Superlinked SIE</span>
              <span><i className="sw blue" />BidTrust deterministic logic</span>
              <span><i className="sw slate" />Groq reasoning, SIE fallback</span>
            </div>
          </div>

          <div className="scene stack-scene">
            <IsoScene w={800} h={820} grid={false} camera="ch5" label="Eight stacked processing layers: tender ingestion, BGE-M3 embeddings, hybrid retrieval, Qwen3 Reranker, grounded reasoning, procurement policy engine, Qwen3Guard and evidence-backed recommendation">
              <g transform={`translate(${ORIGIN.x} ${ORIGIN.y})`}>
                <g className="sie-spine">
                  {stackLayers.map((l, i) => (l.owner === 'superlinked' || l.owner === 'groq' || l.id === 'ingest') && (
                    <g key={l.id} transform={`translate(-160 ${P(0, SD, zOf(i) + 10)[1]})`}>
                      <rect x={0} y={-12} width={8} height={24} rx={4} fill={palette.coral} opacity={l.owner === 'superlinked' ? 0.95 : 0.4} />
                      <text x={-8} y={4} textAnchor="end" className="svg-label tiny strong coral">{l.owner === 'superlinked' ? 'SIE' : l.owner === 'groq' ? 'SIE fallback' : 'OCR on SIE'}</text>
                    </g>
                  ))}
                </g>
                {[...stackLayers].reverse().map((l) => {
                  const i = stackLayers.indexOf(l)
                  const z = zOf(i)
                  const on = i === active
                  const rc = P(SW, 0, z + 10)
                  return (
                    <g key={l.id} className={`slab-${l.id}`} data-focus={`ch5-${l.id}`}>
                      <g className={`hot slab ${on ? 'on' : ''}`} role="button" tabIndex={0} aria-label={`Layer ${l.index}: ${l.title}`} aria-pressed={on} data-cue={`ch5-layer-${l.id}`} onClick={() => select(i)} onKeyDown={(e) => e.key === 'Enter' && select(i)}>
                        {i === N - 1 && <Shadow w={SW} d={SD} spread={16} round />}
                        <RoundBlock w={SW} d={SD} h={12} z={z} r={16} t={LAYER_TONE[l.id]} topFill={on ? '#ffffff' : undefined} sw={on ? 2.8 : 2} />
                        <LayerProps id={l.id} z={z + 12} />
                      </g>
                      <g className="slab-lbl" onClick={() => select(i)}>
                        <line x1={rc[0] + 6} y1={rc[1]} x2={rc[0] + 56} y2={rc[1]} stroke={palette.slate} strokeOpacity={0.5} strokeDasharray="2 3" />
                        <text x={rc[0] + 64} y={rc[1] - 2} className={`svg-label strong ${on ? 'coral' : ''}`}>{l.index} {l.title}</text>
                        <text x={rc[0] + 64} y={rc[1] + 14} className="svg-label tiny mono muted">{l.model}</text>
                      </g>
                    </g>
                  )
                })}
                <g transform={`translate(${P(SW / 2, SD / 2, zOf(N - 1) + 12)[0]} ${P(SW / 2, SD / 2, zOf(N - 1) + 12)[1]})`}>
                  <g className="stack-packet">
                    <Token kind="evidence" />
                  </g>
                </g>
              </g>
            </IsoScene>
          </div>

          <aside className="explorer" aria-live="polite" ref={explorerRef}>
            <div className="ex-top">
              <Segmented label="Explorer view" value={mode} onChange={setMode} options={[{ value: 'business', label: 'Business view' }, { value: 'engineering', label: 'Engineering view' }]} />
              {pinned && <button type="button" className="link-btn" onClick={() => setPinned(false)}>Follow scroll</button>}
            </div>
            <div className="ex-head">
              <span className="mono ex-idx">{layer.index}</span>
              <div>
                <h4>{layer.title}</h4>
                <div className="mono small">{layer.model}</div>
              </div>
            </div>
            <span className={`owner-chip ${OWNER_CLASS[layer.owner]}`}>{OWNER_LABEL[layer.owner]}</span>
            <dl className="ex-rows">
              <div><dt>Purpose</dt><dd>{eng ? layer.engineering : layer.business}</dd></div>
              {eng && <div><dt>Input</dt><dd className="mono">{layer.input}</dd></div>}
              {eng && <div><dt>Output</dt><dd className="mono">{layer.output}</dd></div>}
              <div><dt>Why it matters</dt><dd>{layer.why}</dd></div>
              {!eng && <div><dt>Business benefit</dt><dd>{layer.benefit}</dd></div>}
              <div><dt>Example from our project</dt><dd>{layer.example}</dd></div>
            </dl>
            {layer.evidence.length > 0 && (
              <div className="ex-ev"><span className="small muted">Implementation evidence</span>{layer.evidence.map((id) => <EvidenceTag key={id} id={id} label={benchmarkById(id)?.title} />)}</div>
            )}
            {eng && layer.verificationNote && <p className="small muted">Note: {layer.verificationNote}</p>}
            <div className="ex-nav" role="tablist" aria-label="Layers">
              {stackLayers.map((l, i) => (
                <button key={l.id} type="button" role="tab" aria-selected={i === active} className={`mono ${i === active ? 'on' : ''} ${OWNER_CLASS[l.owner]}`} onClick={() => select(i)}>{l.index}</button>
              ))}
            </div>
          </aside>
        </div>
      </Screen>
      <BenchmarkEvidence />
    </>
  )
}

const METRICS: { id: string; ring?: number; note?: string }[] = [
  { id: 'catalogue-size' },
  { id: 'match-scale', ring: 0.95 },
  { id: 'tender-recall', ring: 1 },
  { id: 'tender-grounded', ring: 13 / 14, note: 'Automatic answer accuracy on the same set: 10/14.' },
  { id: 'tender-page', ring: 10 / 12 },
  { id: 'tender-context', ring: 0.9812 },
]

function BenchmarkEvidence() {
  const build: Build = (tl, q) => {
    tl.from(q('.metric'), { opacity: 0, y: 30, stagger: 0.12, duration: 0.5 }, 0)
    tl.from(q('.ring-fg'), { strokeDashoffset: 2 * Math.PI * 34, stagger: 0.12, duration: 0.9 }, 0.3)
  }
  return (
    <Screen width={1.1} build={build} className="ch5b" label="Chapter 05 benchmark evidence">
      <div className="ch-layout">
        <div className="section-head">
          <div className="kicker"><span className="kicker-n">05</span><span>Benchmark evidence</span></div>
          <h3 className="subhead">Six measurements. Each one stands alone.</h3>
          <p className="body narrow">These metrics come from different tests with different sample sizes. They are not combined into one overall accuracy figure.</p>
        </div>
        <div className="metrics">
          {METRICS.map((m) => {
            const b = benchmarkById(m.id)!
            const c = 2 * Math.PI * 34
            return (
              <article className="metric" key={m.id}>
                <svg viewBox="0 0 84 84" className="ring" aria-hidden>
                  <circle cx={42} cy={42} r={34} fill="none" stroke="#EEE8E0" strokeWidth={8} />
                  {m.ring !== undefined ? (
                    <circle className="ring-fg" cx={42} cy={42} r={34} fill="none" stroke={b.group === 'Tender intelligence' ? palette.violet : palette.coral} strokeWidth={8} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - m.ring)} transform="rotate(-90 42 42)" />
                  ) : (
                    <g transform="translate(42 50)">{[0, 1, 2].map((i) => <rect key={i} x={-18 + i * 13} y={-10 - i * 7} width={10} height={10 + i * 7} rx={2} fill={palette.violet} />)}</g>
                  )}
                </svg>
                <div className="metric-v">{b.display}</div>
                <h4>{b.title}</h4>
                <p className="small">{b.definition}</p>
                <Expand summary="Definition & sample">
                  <ul className="plain small">
                    {b.denominator && <li>Sample: {b.numerator}/{b.denominator}</li>}
                    {b.limitations.map((l) => <li key={l}>{l}</li>)}
                    {m.note && <li>{m.note}</li>}
                  </ul>
                </Expand>
                <EvidenceTag id={m.id} />
              </article>
            )
          })}
        </div>
      </div>
    </Screen>
  )
}
