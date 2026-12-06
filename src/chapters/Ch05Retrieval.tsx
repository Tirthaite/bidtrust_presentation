import { useRef, useState } from 'react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, Expand, Segmented } from '../components/ui'
import { Box, Cylinder, Gate, IsoDefs, P, Receipt, Shadow, Stack, palette, topPlane } from '../iso/iso'
import { stackLayers, type Owner } from '../data/models'
import { benchmarkById } from '../data/benchmarks'
import { useStore } from '../state/store'

const SW = 230
const SD = 150
const GAP = 66
const ORIGIN = { x: 300, y: 480 }
const N = stackLayers.length
const zOf = (i: number) => (N - 1 - i) * GAP

const LAYER_TONE: Record<string, string> = {
  ingest: 'neutral', embed: 'violet', hybrid: 'violet', rerank: 'violet', reason: 'slate', policy: 'blue', guard: 'coral', decision: 'mint',
}
const OWNER_LABEL: Record<Owner, string> = { superlinked: 'Superlinked SIE', bidtrust: 'BidTrust application', groq: 'Groq + SIE fallback', vapi: 'Vapi', infra: 'Infrastructure' }
const OWNER_CLASS: Record<Owner, string> = { superlinked: 'coral', bidtrust: 'blue', groq: 'slate', vapi: 'slate', infra: 'slate' }

function LayerProps({ id, z }: { id: string; z: number }) {
  const cx = SW / 2
  const cy = SD / 2
  switch (id) {
    case 'ingest':
      return <g><Stack x={40} y={30} z={z} n={5} w={50} d={64} accent={palette.blue} />{[0, 1, 2, 3].map((i) => <Box key={i} x={120 + (i % 2) * 34} y={30 + Math.floor(i / 2) * 44} z={z} w={26} d={34} h={4} t="paper" />)}</g>
    case 'embed':
      return <g transform={topPlane(30, 20, z)}>{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={10 + (i % 8) * 22} cy={12 + Math.floor(i / 8) * 34} r={4.5} fill={palette.ink} opacity={0.18 + ((i * 7) % 5) * 0.1} />)}</g>
    case 'hybrid':
      return (
        <g transform={topPlane(0, 0, z)}>
          <path d={`M 20 30 C 90 30, 120 75, 190 75`} stroke={palette.violet} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M 20 120 C 90 120, 120 75, 190 75`} stroke={palette.blue} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="2 9" />
          <circle cx={200} cy={75} r={9} fill={palette.ink} opacity={0.6} />
        </g>
      )
    case 'rerank':
      return <g>{[0, 1, 2, 3].map((i) => <Box key={i} x={40} y={22 + i * 28} z={z} w={150 - i * 30} d={18} h={8 + (3 - i) * 4} t={i === 0 ? 'violet' : 'paper'} />)}</g>
    case 'reason':
      return <g><Cylinder cx={cx - 20} cy={cy} z={z} r={30} h={26} t="slate" rings={1} /><Box x={cx + 40} y={cy - 20} z={z} w={34} d={34} h={22} t="coral" /></g>
    case 'policy':
      return <g transform={`translate(${P(cx, cy, z)[0]} ${P(cx, cy, z)[1]}) scale(0.7)`}><Gate t="blue" barTone="red" /></g>
    case 'guard':
      return <g><Box x={cx - 24} y={cy - 24} z={z} w={48} d={48} h={30} t="coral" /><g transform={`translate(${P(cx, cy, z + 30)[0]} ${P(cx, cy, z + 30)[1] - 14})`}><path d="M0 -12 L10 -7 L10 3 Q10 10 0 14 Q-10 10 -10 3 L-10 -7 Z" fill="#fff" stroke={palette.coral} strokeWidth={1.5} /></g></g>
    case 'decision':
      return <g transform={`translate(${P(cx - 25, cy - 39, z)[0]} ${P(cx - 25, cy - 39, z)[1]})`}><Receipt t="mint" /></g>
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
            <svg viewBox="0 0 800 720" role="img" aria-label="Eight stacked processing layers: tender ingestion, BGE-M3 embeddings, hybrid retrieval, Qwen3 Reranker, grounded reasoning, procurement policy engine, Qwen3Guard and evidence-backed recommendation">
              <IsoDefs id="s" />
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
                    <g key={l.id} className={`slab-${l.id}`}>
                      <g className={`hot slab ${on ? 'on' : ''}`} role="button" tabIndex={0} aria-label={`Layer ${l.index}: ${l.title}`} aria-pressed={on} onClick={() => select(i)} onKeyDown={(e) => e.key === 'Enter' && select(i)}>
                        {i === N - 1 && <Shadow w={SW} d={SD} spread={16} />}
                        <Box w={SW} d={SD} h={10} z={z} t={LAYER_TONE[l.id]} topFill={on ? '#ffffff' : undefined} sw={on ? 2 : 1} />
                        <LayerProps id={l.id} z={z + 10} />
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
                    <polygon points="0,-9 16,0 0,9 -16,0" fill={palette.coral} stroke="#fff" strokeWidth={2} />
                  </g>
                </g>
              </g>
            </svg>
          </div>

          <aside className="explorer" aria-live="polite">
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
