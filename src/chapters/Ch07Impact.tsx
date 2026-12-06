import { useMemo, useState } from 'react'
import { ExternalLink, RotateCcw, Lock } from 'lucide-react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag, inr, signedInr } from '../components/ui'
import { AgentStation, Box, Cylinder, Engine, Gate, IsoDefs, P, Receipt, Shadow, Stack, ChatObj, WaveObj, SpreadsheetObj, palette } from '../iso/iso'
import { calculate, calculatorDefaults, calculatorFields, customers, impacts, revenue, revenueNote, type CalculatorInputs } from '../data/business'
import { benchmarkById } from '../data/benchmarks'
import { submissionLinks } from '../data/submission'
import { CATEGORY_LABEL } from '../data/types'
import { nav } from '../state/nav'

const HEADLINE_METRICS = [
  { id: 'match-sie-optimized', value: 97.5, dec: 1, suffix: '%', label: 'Catalogue matching accuracy' },
  { id: 'match-scale', value: 95, dec: 0, suffix: '%', label: 'Matching accuracy at 5,000-product scale' },
  { id: 'neg-saving', value: 13.6, dec: 1, suffix: '%', label: 'Controlled negotiation savings' },
  { id: 'wf-tests', value: 171, dec: 0, suffix: '', label: 'Passing tests at documented milestone' },
  { id: 'wf-tender', value: 60, dec: 0, suffix: '-page', label: 'Synthetic tender evaluation' },
]

export function Ch07Impact() {
  return (
    <>
      <EvidenceAndImpact />
      <Calculator />
      <CustomersRevenue />
      <FinalReveal />
    </>
  )
}

/* ── Screen A: prototype evidence + business impact ───────────────────── */

function EvidenceAndImpact() {
  const build: Build = (tl, q) => {
    tl.from(q('.ch7-head > *'), { opacity: 0, y: 16, stagger: 0.08, duration: 0.4 }, 0)
    HEADLINE_METRICS.forEach((m, i) => {
      const o = { v: m.value }
      tl.from(o, {
        v: 0, duration: 1, ease: 'power2.out',
        onUpdate: () => q(`.num-${i}`).forEach((el) => (el.textContent = o.v.toFixed(m.dec))),
      }, 0.2 + i * 0.12)
    })
    tl.from(q('.pe-item'), { opacity: 0, y: 20, stagger: 0.12, duration: 0.5 }, 0.2)
    tl.from(q('.cmp-trad > *'), { opacity: 0, x: -20, stagger: 0.08, duration: 0.4 }, 0.8)
    tl.from(q('.cmp-agent > *'), { opacity: 0, scale: 0.8, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.4 }, 1.2)
    tl.from(q('.impact-list li'), { opacity: 0, x: 12, stagger: 0.06, duration: 0.3 }, 1.0)
  }
  return (
    <Screen width={1.15} build={build} className="ch7a" label="Chapter 07 prototype evidence and business impact">
      <div className="ch-layout">
        <div className="ch7-head">
          <ChapterHead n="07" kicker="Business impact and commercial potential" title={<>Faster decisions. Lower costs. <em>Human control.</em></>} />
        </div>
        <div className="pe-row">
          {HEADLINE_METRICS.map((m, i) => {
            const b = benchmarkById(m.id)!
            return (
              <div className="pe-item" key={m.id}>
                <div className="pe-v"><span className={`num-${i} mono`}>{m.value.toFixed(m.dec)}</span><span className="pe-suf">{m.suffix}</span></div>
                <div className="pe-l">{m.label}</div>
                <EvidenceTag id={m.id} label={CATEGORY_LABEL[b.category]} />
              </div>
            )
          })}
        </div>
        <div className="impact-grid">
          <div className="impact-cmp">
            <svg viewBox="0 0 760 300" role="img" aria-label="Left: departmental handoffs in a line with waiting indicators. Right: four agents around a supervisor on a shared Superlinked layer.">
              <IsoDefs id="i" />
              <g className="cmp-trad">
                {Array.from({ length: 5 }, (_, i) => {
                  const [x, y] = P(i * 70, 0)
                  return (
                    <g key={i} transform={`translate(${60 + x} ${70 + y})`}>
                      <Box x={-18} y={-18} w={36} d={36} h={22} t="neutral" />
                      <g transform="translate(0 -40)"><Cylinder r={7} h={5} t="amber" /></g>
                    </g>
                  )
                })}
                <text x={60} y={290} className="svg-label strong small">Departmental handoffs</text>
              </g>
              <g className="cmp-agent" transform="translate(560 150)">
                <Box x={-110} y={-110} w={220} d={220} h={8} t="coral" />
                {[[-60, -60], [60, -60], [-60, 60], [60, 60]].map(([x, y], i) => {
                  const [a, b] = P(x, y, 8)
                  return <g key={i} transform={`translate(${a} ${b}) scale(0.55)`}><AgentStation /></g>
                })}
                <g transform={`translate(0 ${P(0, 0, 8)[1]})`}><Box x={-16} y={-16} w={32} d={32} h={30} t="blue" /></g>
                <text x={-100} y={140} className="svg-label strong small">Coordinated agents on Superlinked SIE</text>
              </g>
            </svg>
          </div>
          <div>
            <h3 className="subhead small-sub">What BidTrust aims to change</h3>
            <ul className="impact-list">
              {impacts.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </Screen>
  )
}

/* ── Screen B: calculator ─────────────────────────────────────────────── */

function Calculator() {
  const [vals, setVals] = useState<Record<keyof CalculatorInputs, string>>(
    () => Object.fromEntries(Object.entries(calculatorDefaults).map(([k, v]) => [k, String(v)])) as Record<keyof CalculatorInputs, string>,
  )
  const inputs = useMemo(() => Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, Number(v)])) as unknown as CalculatorInputs, [vals])
  const r = calculate(inputs)
  const maxCost = Math.max(r.traditionalCost, r.assistedCost, 1)
  const neg = r.savingPerTender < 0

  const set = (k: keyof CalculatorInputs, raw: string) => {
    if (raw === '') return setVals((s) => ({ ...s, [k]: '' }))
    const n = Number(raw)
    if (!Number.isFinite(n)) return
    setVals((s) => ({ ...s, [k]: String(Math.max(0, n)) }))
  }
  const reset = () => setVals(Object.fromEntries(Object.entries(calculatorDefaults).map(([k, v]) => [k, String(v)])) as Record<keyof CalculatorInputs, string>)

  const build: Build = (tl, q) => {
    tl.from(q('.calc-in, .calc-out'), { opacity: 0, y: 30, stagger: 0.2, duration: 0.6 }, 0)
  }
  const days = { t: Math.max(0, inputs.traditionalDays || 0), a: Math.max(0, inputs.assistedDays || 0) }
  const maxDays = Math.max(days.t, days.a, 1)

  return (
    <Screen width={1.15} build={build} className="ch7b" label="Chapter 07 business calculator">
      <div className="ch-layout calc">
        <div className="calc-in">
          <div className="kicker"><span className="kicker-n">07</span><span>Interactive business calculator</span></div>
          <h3 className="subhead">Try your own assumptions.</h3>
          <p className="small muted">Illustrative scenario projections. Not verified customer ROI.</p>
          <div className="calc-fields">
            {calculatorFields.map((f) => (
              <label key={f.key} className="calc-field">
                <span>{f.label}</span>
                <span className="calc-input">
                  {f.unit === '₹' && <i>₹</i>}
                  <input type="number" inputMode="decimal" min={0} max={f.max} step={f.step} value={vals[f.key]} onChange={(e) => set(f.key, e.target.value)} aria-label={f.label} />
                  {f.unit !== '₹' && <i>{f.unit}</i>}
                </span>
              </label>
            ))}
          </div>
          <div className="row-actions">
            <button type="button" className="btn ghost" onClick={reset}><RotateCcw size={14} /> Reset assumptions</button>
            <EvidenceTag id="calculator" />
          </div>
        </div>

        <div className="calc-out" aria-live="polite">
          <div className="co-block">
            <div className="co-lbl">Administrative cost per tender</div>
            <div className="co-bars">
              <div className="co-bar"><span>Traditional</span><i style={{ width: `${(r.traditionalCost / maxCost) * 100}%` }} className="trad" /><b className="mono">{inr(r.traditionalCost)}</b></div>
              <div className="co-bar"><span>AI-assisted</span><i style={{ width: `${(r.assistedCost / maxCost) * 100}%` }} className="ai" /><b className="mono">{inr(r.assistedCost)}</b></div>
            </div>
            <div className="small muted mono">traditional hours × hourly cost · assisted hours × hourly cost + AI processing</div>
          </div>
          <div className="co-block">
            <div className="co-lbl">Cycle time</div>
            <div className="co-bars">
              <div className="co-bar"><span>Traditional</span><i style={{ width: `${(days.t / maxDays) * 100}%` }} className="trad" /><b className="mono">{days.t} d</b></div>
              <div className="co-bar"><span>AI-assisted</span><i style={{ width: `${(days.a / maxDays) * 100}%` }} className="ai" /><b className="mono">{days.a} d</b></div>
            </div>
          </div>
          <div className="co-kpis">
            <div className={neg ? 'neg' : ''}><span>Saving per tender</span><b className="mono">{signedInr(r.savingPerTender)}</b></div>
            <div className={r.cycleReductionPct !== null && r.cycleReductionPct < 0 ? 'neg' : ''}><span>Cycle-time reduction</span><b className="mono">{r.cycleReductionPct === null ? 'n/a' : `${r.cycleReductionPct.toFixed(1)}%`}</b></div>
            <div className={neg ? 'neg' : ''}><span>Monthly savings</span><b className="mono">{signedInr(r.monthlySaving)}</b></div>
            <div className={neg ? 'neg' : ''}><span>Annual savings</span><b className="mono">{signedInr(r.annualSaving)}</b></div>
          </div>
          {neg && <p className="small warn">Under these assumptions the AI-assisted process costs more per tender. The result is shown as a negative saving.</p>}
          {r.cycleReductionPct === null && <p className="small warn">Cycle-time reduction needs a traditional cycle above 0 days.</p>}
          <p className="small muted">Illustrative scenario projection based on the assumptions on the left.</p>
        </div>
      </div>
    </Screen>
  )
}

/* ── Screen C: customers + revenue ────────────────────────────────────── */

function CustomerIll({ id }: { id: string }) {
  switch (id) {
    case 'mfg':
      return <g><Box x={-40} y={-30} w={80} d={60} h={34} t="sand" />{[0, 1, 2].map((i) => <Box key={i} x={-40 + i * 27} y={-30} z={34} w={27} d={60} h={12} t="neutral" />)}<Cylinder cx={30} cy={-20} z={46} r={7} h={30} t="coral" /></g>
    case 'infra':
      return <g><Box x={-36} y={-6} w={46} d={40} h={40} t="neutral" /><Box x={20} y={-30} w={10} d={10} h={100} t="amber" /><Box x={-40} y={-30} w={80} d={8} h={8} z={100} t="amber" /></g>
    case 'auto':
      return <g>{[0, 1, 2].map((i) => <Cylinder key={i} cx={-20} cy={10} z={i * 12} r={16} h={10} t="slate" />)}<Box x={10} y={-30} w={34} d={34} h={28} t="sand" /><Box x={10} y={-30} w={34} d={34} h={20} z={28} t="sand" /></g>
    case 'elec':
      return <g><Box x={-34} y={-26} w={68} d={52} h={40} t="blue" />{[-18, 0, 18].map((x) => <Cylinder key={x} cx={x} cy={0} z={40} r={5} h={24} t="paper" rings={2} />)}</g>
    case 'sme':
      return <g><Box x={-30} y={-24} w={60} d={48} h={30} t="mint" /><Box x={-30} y={-24} w={60} d={48} h={10} z={30} t="paper" /><Box x={36} y={0} w={24} d={24} h={18} t="sand" /></g>
    case 'ent':
      return <g><Box x={-24} y={-24} w={48} d={48} h={100} t="violet" />{[0, 1, 2, 3, 4].map((i) => <Box key={i} x={-24} y={-24} z={18 + i * 18} w={48} d={48} h={2} t="paper" />)}</g>
  }
  return null
}

function CustomersRevenue() {
  const build: Build = (tl, q) => {
    tl.from(q('.cust'), { opacity: 0, y: 30, stagger: 0.08, duration: 0.5 }, 0)
    tl.from(q('.tier'), { opacity: 0, y: -40, stagger: 0.2, duration: 0.6, ease: 'back.out(1.4)' }, 0.5)
    tl.from(q('.rev-item'), { opacity: 0, x: 20, stagger: 0.2, duration: 0.5 }, 0.7)
  }
  return (
    <Screen width={1.15} build={build} className="ch7c" label="Chapter 07 customers and revenue model">
      <div className="ch-layout two-equal">
        <section>
          <div className="kicker"><span className="kicker-n">07</span><span>Target customers</span></div>
          <h3 className="subhead">Built for organizations that buy from many suppliers.</h3>
          <div className="custs">
            {customers.map((c) => (
              <div className="cust" key={c.id}>
                <svg viewBox="-80 -130 160 170" aria-hidden><IsoDefs id={c.id} /><Shadow x={-40} y={-30} w={80} d={60} /><CustomerIll id={c.id} /></svg>
                <span>{c.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section>
          <div className="kicker"><span>Proposed revenue model</span></div>
          <h3 className="subhead">Three proposed revenue streams.</h3>
          <div className="rev">
            <svg viewBox="-170 -200 340 260" className="rev-ill" aria-hidden>
              <IsoDefs id="rv" />
              <Shadow x={-110} y={-110} w={220} d={220} />
              <g className="tier"><Box x={-110} y={-110} w={220} d={220} h={18} t="blue" /></g>
              <g className="tier"><Box x={-80} y={-80} w={160} d={160} h={18} z={34} t="violet" /></g>
              <g className="tier"><Box x={-50} y={-50} w={100} d={100} h={18} z={68} t="coral" /></g>
            </svg>
            <ol className="rev-list">
              {revenue.map((r, i) => (
                <li className={`rev-item t${i}`} key={r.title}><span className="mono">{String(i + 1).padStart(2, '0')}</span><div><b>{r.title}</b><p className="small">{r.body}</p></div></li>
              ))}
            </ol>
          </div>
          <p className="small muted">{revenueNote}</p>
        </section>
      </div>
    </Screen>
  )
}

/* ── Screen D: final architecture reveal ──────────────────────────────── */

const CHAIN = [
  { id: 'inputs', label: 'Supplier inputs', x: 90, y: 230 },
  { id: 'sie', label: 'Superlinked intelligence', x: 300, y: 300 },
  { id: 'agents', label: 'Specialized agents', x: 520, y: 220 },
  { id: 'sup', label: 'Procurement supervisor', x: 700, y: 330 },
  { id: 'policy', label: 'Policy validation', x: 860, y: 250 },
  { id: 'human', label: 'Human approval', x: 1010, y: 330 },
  { id: 'rec', label: 'Purchasing recommendation', x: 1150, y: 250 },
]

function FinalReveal() {
  const build: Build = (tl, q) => {
    tl.from(q('.fr-link'), { strokeDashoffset: 1400, duration: 2.4, ease: 'none' }, 0.2)
    CHAIN.forEach((c, i) => {
      tl.from(q(`.fr-${c.id}`), { opacity: 0, y: -50, duration: 0.5, ease: 'back.out(1.5)' }, 0.2 + i * 0.33)
      tl.from(q(`.frl-${c.id}`), { opacity: 0, duration: 0.3 }, 0.4 + i * 0.33)
    })
    tl.from(q('.closing > *'), { opacity: 0, y: 20, stagger: 0.12, duration: 0.5 }, 2.6)
    tl.to({}, { duration: 0.4 })
  }
  const d = CHAIN.map((c, i) => `${i ? 'L' : 'M'} ${c.x} ${c.y + 20}`).join(' ')
  return (
    <Screen hold={0.6} build={build} className="ch7d" label="Chapter 07 final architecture and submission">
      <div className="ch-layout final">
        <div className="scene final-scene">
          <svg viewBox="0 0 1260 440" role="img" aria-label="The complete BidTrust ecosystem: supplier inputs, Superlinked intelligence, specialized agents, procurement supervisor, policy validation, human approval and purchasing recommendation">
            <IsoDefs id="f" />
            <path className="fr-link" d={d} fill="none" stroke={palette.coral} strokeWidth={2.5} strokeDasharray="1400" strokeDashoffset={0} strokeOpacity={0.6} />
            {CHAIN.map((c) => (
              <g key={c.id} transform={`translate(${c.x} ${c.y})`}>
                <g className={`fr-${c.id}`}>
                  {c.id === 'inputs' && <g><g transform="translate(-30 -10)"><Stack n={3} w={40} d={52} accent={palette.coral} /></g><g transform="translate(30 10) scale(0.7)"><SpreadsheetObj /></g><g transform="translate(-10 50) scale(0.6)"><ChatObj /></g><g transform="translate(40 -40) scale(0.55)"><WaveObj /></g></g>}
                  {c.id === 'sie' && <Engine scale={0.7} />}
                  {c.id === 'agents' && [[-40, -40], [40, -40], [-40, 40], [40, 40]].map(([x, y], i) => { const [a, b] = P(x, y); return <g key={i} transform={`translate(${a} ${b}) scale(0.5)`}><AgentStation /></g> })}
                  {c.id === 'sup' && <g><Shadow x={-36} y={-36} w={72} d={72} /><Box x={-36} y={-36} w={72} d={72} h={12} t="blue" /><Box x={-22} y={-22} w={44} d={44} h={34} z={12} t="ink" /><Cylinder r={12} h={16} z={46} t="blue" /></g>}
                  {c.id === 'policy' && <g transform="scale(0.8)"><Gate t="blue" barTone="red" /></g>}
                  {c.id === 'human' && <g transform="scale(0.8)"><Gate t="amber" barTone="amber" /></g>}
                  {c.id === 'rec' && <g transform="translate(-25 -40)"><Shadow w={50} d={78} /><Receipt t="mint" /></g>}
                </g>
                <text className={`frl-${c.id} svg-label strong small`} x={0} y={c.y < 260 ? 110 : 80} textAnchor="middle">{c.label}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="closing">
          <div className="submission">
            <div className="kicker"><span>Final submission</span></div>
            <ul className="sub-links">
              {submissionLinks.map((l) => (
                <li key={l.id}>
                  {l.url ? (
                    <a href={l.url} target="_blank" rel="noreferrer">{l.label}<ExternalLink size={13} /></a>
                  ) : (
                    <span className="unavail" aria-disabled="true" title="Link not yet available"><Lock size={12} />{l.label}<em>Unavailable</em></span>
                  )}
                  {l.note && <small>{l.note}</small>}
                </li>
              ))}
            </ul>
          </div>
          <p className="closing-line">BidTrust AI — Powered by <span className="sl">Superlinked</span>. Built for intelligent procurement.</p>
          <button type="button" className="btn primary" onClick={() => nav.replay()}><RotateCcw size={15} /> Replay experience</button>
        </div>
      </div>
    </Screen>
  )
}
