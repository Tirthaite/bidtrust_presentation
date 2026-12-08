import { useState } from 'react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag } from '../components/ui'
import { FitSvg, IsoScene, Prism, Cyl, Plate, Shadow, Footprint, Flow, Pill, Note, PaperPile, PdfQuote, Workstation, P, palette, INK, type Role } from '../components/isometric'
import { stations } from '../data/agents'
import { research } from '../data/research'
import { useStore } from '../state/store'
import { anchorOf, type TipAnchor } from '../layout/anchor'
import { revealInView } from '../layout/reveal'

const SPACING = 150
const ORIGIN = { x: 120, y: 150 }
const VB = { w: 1100, h: 640 }
const st = (i: number) => {
  const [x, y] = P(i * SPACING, 0)
  return { x: x + ORIGIN.x, y: y + ORIGIN.y }
}
const TOTAL_DAYS = stations.reduce((s, x) => s + x.workDays + x.waitDays, 0)
const WORK_DAYS = stations.reduce((s, x) => s + x.workDays, 0)
const OFFSETS = stations.map((_, i) => stations.slice(0, i).reduce((a, x) => a + x.workDays + x.waitDays, 0))
const ROLE: Record<string, Role> = { sv: 'validation', rfi: 'rfi', tech: 'technical', fin: 'financial', neg: 'negotiation', auth: 'approval' }

/** Amber waiting clock standing beside a handoff. */
function WaitClock() {
  return (
    <g>
      <Cyl r={13} h={7} t="amber" />
      <g transform={`translate(0 ${-7 - 22})`}>
        <circle r={13} fill="#fff" stroke={INK} strokeWidth={1.8} />
        <path d="M0 -8 V0 L5 4" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        <rect x={-1.5} y={9} width={3} height={6} fill={INK} />
      </g>
    </g>
  )
}

const PINS: { id: string; at: number; x: number; y: number; lines: string[] }[] = [
  { id: 'deloitte-silos', at: 1, x: 640, y: 40, lines: ['respondents cite siloed', 'working practices'] },
  { id: 'cag-ongc', at: 3, x: 820, y: 150, lines: ['avoidable expenditure', 'linked to delayed buying'] },
  { id: 'cag-mppt', at: 5, x: 900, y: 290, lines: ['for one bid evaluation', '(public audit finding)'] },
]

export function Ch02Problem() {
  const [hover, setHover] = useState<number | null>(null)
  const [openCase, setOpenCase] = useState<string | null>(null)
  const { openDrawer } = useStore()
  const [tipPos, setTipPos] = useState<TipAnchor | null>(null)
  const hoverStation = (i: number | null) => { setHover(i); setTipPos(i === null ? null : anchorOf(document.querySelector(`[data-cue="ch2-station-${i}"]`))) }
  const last = st(stations.length - 1)

  const build: Build = (tl, q) => {
    tl.from(q('.station-g'), { y: 24, stagger: 0.1, duration: 0.5 }, 0)
    const doc = q('.quote-doc')
    const start = st(0)
    tl.fromTo(doc, { x: start.x - last.x - 40, y: start.y - last.y - 20, opacity: 0 }, { x: start.x - last.x, y: start.y - last.y, opacity: 1, duration: 0.4 }, 0.6)
    let t = 1.0
    stations.forEach((_s, i) => {
      const p = st(i)
      tl.to(doc, { x: p.x - last.x, y: p.y - last.y, duration: 0.45, ease: 'power1.inOut' }, t)
      tl.from(q(`.work-${i}`), { scaleX: 0, transformOrigin: 'left center', duration: 0.35, ease: 'none' }, t + 0.45)
      tl.from(q(`.pile-${i}`), { opacity: 0, y: -16, duration: 0.3 }, t + 0.5)
      tl.from(q(`.wait-${i}`), { opacity: 0, scale: 0.4, transformOrigin: '50% 100%', duration: 0.3, ease: 'back.out(2)' }, t + 0.8)
      tl.from(q(`.waitbar-${i}`), { scaleX: 0, transformOrigin: 'left center', duration: 0.6, ease: 'none' }, t + 0.8)
      if (i > 0) tl.from(q(`.recheck-${i}`), { opacity: 0, y: 8, duration: 0.3 }, t + 0.6)
      t += 1.45
    })
    const counter = { v: TOTAL_DAYS }
    tl.from(counter, {
      v: 0,
      duration: t - 1,
      ease: 'none',
      onUpdate: () => { q('.day-count').forEach((el) => (el.textContent = String(Math.round(counter.v)))) },
    }, 1.0)
    tl.from(q('.wv-compare'), { opacity: 0, y: 12, duration: 0.5 }, t - 0.4)
  }

  const buildB: Build = (tl, q) => {
    tl.from(q('.exhibit'), { opacity: 0, y: 40, stagger: 0.25, duration: 0.8 }, 0)
    tl.from(q('.exhibit-ill'), { scale: 0.7, transformOrigin: '50% 100%', stagger: 0.25, duration: 0.8, ease: 'back.out(1.6)' }, 0.1)
  }

  const scale = 100 / TOTAL_DAYS

  return (
    <>
      <Screen hold={0.6} build={build} reveal=".ch-copy > *" className="ch2a" label="Chapter 02 assembly line">
        <div className="ch-layout two-col">
          <div className="ch-copy">
            <ChapterHead n="02" kicker="The hidden cost of procurement" title={<>The bottleneck isn't just the work. <em>It's the wait between the work.</em></>} />
            <p className="body">Supplier selection involves several departmental responsibilities. Each one is reasonable on its own. Run as handoffs, they create repeated checks, messages back and forth, and approval queues.</p>
            <ol className="ctx-list">
              {stations.map((s, i) => (
                <li key={s.id} className={hover === i ? 'on' : ''} onMouseEnter={() => hoverStation(i)} onMouseLeave={() => hoverStation(null)}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>{s.name}
                </li>
              ))}
            </ol>
            <p className="small muted">Not every organization runs these steps strictly in sequence. The line shows how tasks that could run independently still wait when work moves by handoff.</p>
          </div>

          <div className="scene line-scene">
            <IsoScene w={VB.w} h={VB.h} gridOrigin={[ORIGIN.x, ORIGIN.y]} camera="ch2" label="A supplier quotation travels through six departmental workstations, collecting paper piles and waiting periods at each handoff">
              {/* conveyor lane */}
              <g transform={`translate(${ORIGIN.x} ${ORIGIN.y})`} data-focus="ch2-lane">
                <Shadow x={-80} y={70} w={SPACING * 5 + 160} d={60} spread={6} />
                <Plate x={-80} y={70} w={SPACING * 5 + 160} d={60} h={8} r={18} t="neutral" />
                <Footprint x={-64} y={92} z={8} w={SPACING * 5 + 128} d={16} r={8} dash="10 8" opacity={0.6} />
              </g>
              {/* handoff flows with re-verification loops */}
              {stations.map((_s, i) => {
                if (i === 0) return null
                const a = st(i - 1), b = st(i)
                const [ax, ay] = P(50, 100, 8), [bx, by] = P(-50, 100, 8)
                return (
                  <g key={i}>
                    <Flow d={`M${a.x + ax} ${a.y + ay} L${b.x + bx} ${b.y + by}`} state="idle" />
                    <g className={`recheck-${i}`}>
                      <Flow d={`M${b.x + bx - 8} ${b.y + by - 40} C${b.x + bx - 30} ${b.y + by - 90}, ${a.x + ax + 30} ${a.y + ay - 90}, ${a.x + ax + 10} ${a.y + ay - 46}`} state="conditional" />
                      <Pill x={(a.x + b.x) / 2 + 52} y={(a.y + b.y) / 2 + 30} text="re-verify" tone="amber" size={9.5} />
                    </g>
                  </g>
                )
              })}
              {stations.map((s, i) => {
                const p = st(i)
                return (
                  <g key={s.id} transform={`translate(${p.x} ${p.y})`} data-focus={`ch2-station-${i}`}>
                    <g transform={`translate(${P(60, -40)[0]} ${P(60, -40)[1]})`}><g className={`pile-${i}`}>
                      <PaperPile n={2 + i} w={30} d={38} accent={i % 2 ? palette.amber : palette.blue} />
                    </g></g>
                    <g
                      className={`station-g hot ${hover === i ? 'is-hover' : ''}`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${s.name}: ${s.role}`}
                      data-cue={`ch2-station-${i}`}
                      onMouseEnter={() => hoverStation(i)}
                      onMouseLeave={() => hoverStation(null)}
                      onFocus={() => hoverStation(i)}
                      onBlur={() => hoverStation(null)}
                      transform="scale(0.8)"
                    >
                      <Workstation role={ROLE[s.id]} human />
                    </g>
                    <g transform={`translate(${P(70, 70)[0]} ${P(70, 70)[1]})`}><g className={`wait-${i}`}>
                      <WaitClock />
                    </g></g>
                  </g>
                )
              })}
              {stations.map((s, i) => {
                const p = st(i)
                const [wx, wy] = P(70, 70)
                return (
                  <g key={s.id} pointerEvents="none">
                    <Pill x={p.x - 40} y={p.y - 104} text={s.name} tone="paper" size={10.5} bold />
                    <g className={`wait-${i}`}><Pill x={p.x + wx + 18} y={p.y + wy + 14} text={`+${s.waitDays}d wait`} tone="amber" size={10} align="start" /></g>
                  </g>
                )
              })}
              {PINS.map((pin) => {
                const p = st(pin.at)
                const r = research.find((x) => x.id === pin.id)!
                return (
                  <g key={pin.id} className="hot research-pin" role="button" tabIndex={0} data-cue={`ch2-pin-${pin.id}`} aria-label={`${r.title}: ${r.display}. Open source details.`} onClick={() => openDrawer(pin.id)} onKeyDown={(e) => e.key === 'Enter' && openDrawer(pin.id)}>
                    <path d={`M${pin.x + 20} ${pin.y + 70} L${p.x + 30} ${p.y - 100}`} stroke={INK} strokeWidth={1.2} strokeDasharray="2 3" />
                    <circle cx={p.x + 30} cy={p.y - 100} r={3} fill={INK} />
                    <Note x={pin.x} y={pin.y} w={190} title={r.display} lines={pin.lines} tone="amber" />
                  </g>
                )
              })}
              <g transform={`translate(${last.x} ${last.y})`}>
                <g className="quote-doc">
                  <g transform={`translate(${P(0, 100, 8)[0]} ${P(0, 100, 8)[1] - 4}) scale(0.55)`}><PdfQuote sheets={2} /></g>
                </g>
              </g>
            </IsoScene>
            {hover !== null && tipPos && (
              <div className="tip" style={{ left: tipPos?.x, top: tipPos?.y }} role="tooltip">
                <strong>{stations[hover].name}</strong>
                <span>{stations[hover].role}</span>
              </div>
            )}
          </div>
        </div>

        <div className="timeline-strip">
          <div className="tl-head">
            <span className="mono small">Illustrative timeline · cycles can exceed 30 days</span>
            <span className="day-big"><span className="day-count mono">{TOTAL_DAYS}</span> days</span>
          </div>
          <div className="tl-bar" aria-label={`Illustrative: ${WORK_DAYS} days of work and ${TOTAL_DAYS - WORK_DAYS} days of waiting`}>
            {stations.map((s, i) => {
              const left = OFFSETS[i]
              return (
                <div key={s.id} className="tl-seg" style={{ left: `${left * scale}%`, width: `${(s.workDays + s.waitDays) * scale}%` }}>
                  <i className={`tl-work work-${i}`} style={{ width: `${(s.workDays / (s.workDays + s.waitDays)) * 100}%` }} />
                  <i className={`tl-wait waitbar-${i}`} style={{ width: `${(s.waitDays / (s.workDays + s.waitDays)) * 100}%` }} />
                  <span className="tl-lbl">{s.name}</span>
                </div>
              )
            })}
          </div>
          <div className="wv-compare">
            <span><i className="sw work" /> Evaluation work <b>{WORK_DAYS} days</b></span>
            <span><i className="sw wait" /> Waiting between handoffs <b>{TOTAL_DAYS - WORK_DAYS} days</b></span>
            <EvidenceTag id="illustrative-timeline" label="Illustrative, not measured" />
            <span className="small muted">Documented cases have taken several months (see the CAG findings below).</span>
          </div>
        </div>
      </Screen>

      <Screen width={1.05} build={buildB} className="ch2b" label="Chapter 02 evidence">
        <div className="ch-layout">
          <div className="section-head">
            <div className="kicker"><span className="kicker-n">02</span><span>Real business evidence</span></div>
            <h3 className="subhead">Delay has a documented cost.</h3>
            <p className="body narrow">Public audit findings and an industry survey show what slow, siloed procurement can cost. Select a finding to read the case.</p>
          </div>
          <div className="exhibits">
            {research.map((r, i) => {
              const open = openCase === r.id
              return (
                <article key={r.id} className={`exhibit ${open ? 'open' : ''}`}>
                  <button type="button" className="exhibit-hit" aria-expanded={open} onClick={(e) => { const card = e.currentTarget.closest('.exhibit'); setOpenCase(open ? null : r.id); if (!open) requestAnimationFrame(() => requestAnimationFrame(() => revealInView(card))) }}>
                    <FitSvg className="exhibit-ill" viewBox="-130 -170 260 210" aria-hidden>
                      <defs><filter id="iso-soft"><feGaussianBlur stdDeviation="5" /></filter></defs>
                      
                      {i === 0 && (
                        <g>
                          <Shadow x={-40} y={-50} w={80} d={100} />
                          {Array.from({ length: 12 }, (_, k) => <Prism key={k} x={-40} y={-50} z={k * 9} w={80} d={100} h={6} t={k === 11 ? 'amber' : 'paper'} sw={1.5} />)}
                        </g>
                      )}
                      {i === 1 && (
                        <g>
                          {[[-50, -10, 9], [0, -30, 12], [40, 20, 6], [-10, 40, 4]].map(([x, y, n], k) => (
                            <g key={k}>{Array.from({ length: n }, (_, j) => <Cyl key={j} cx={x} cy={y} z={j * 9} r={22} h={7} t={j === n - 1 ? 'amber' : 'sand'} sw={1.5} />)}</g>
                          ))}
                        </g>
                      )}
                      {i === 2 && (
                        <g>
                          {[[-60, -20], [-10, -60], [20, 20], [70, -20]].map(([x, y], k) => (
                            <Cyl key={k} cx={x} cy={y} r={20} h={k < 2 ? 110 : 80} t={k === 0 || k === 1 ? 'amber' : 'neutral'} rings={3} />
                          ))}
                        </g>
                      )}
                    </FitSvg>
                    <div className="exhibit-value">{r.display}</div>
                    <h4>{r.title}</h4>
                    <p className="small muted">{r.sourceTitle}</p>
                    <span className="exhibit-more">{open ? 'Hide case' : 'Read the case'}</span>
                  </button>
                  {open && (
                    <div className="exhibit-detail">
                      <p>{r.detail}</p>
                      <EvidenceTag id={r.id} label="Source and limitations" />
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </Screen>
    </>
  )
}
