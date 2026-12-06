import { useState } from 'react'
import { Screen, type Build } from '../components/Screen'
import { ChapterHead, EvidenceTag } from '../components/ui'
import { Box, Cylinder, IsoDefs, P, Shadow, Sheet, Stack, palette, FloorGrid } from '../iso/iso'
import { stations } from '../data/agents'
import { research } from '../data/research'

const SPACING = 150
const ORIGIN = { x: 150, y: 150 }
const st = (i: number) => {
  const [x, y] = P(i * SPACING, 0)
  return { x: x + ORIGIN.x, y: y + ORIGIN.y }
}
const TOTAL_DAYS = stations.reduce((s, x) => s + x.workDays + x.waitDays, 0)
const WORK_DAYS = stations.reduce((s, x) => s + x.workDays, 0)
const OFFSETS = stations.map((_, i) => stations.slice(0, i).reduce((a, x) => a + x.workDays + x.waitDays, 0))

function StationObj({ i, hot }: { i: number; hot: boolean }) {
  return (
    <g>
      <Shadow x={-40} y={-120} w={80} d={60} spread={6} />
      <Box x={-40} y={-120} w={80} d={60} h={34} t={hot ? 'sand' : 'neutral'} />
      <Box x={-24} y={-116} w={48} d={4} h={24} z={34} t="ink" />
      <Sheet x={-30} y={-104} z={34} w={26} d={32} lines={3} />
      <text x={P(0, -90, 0)[0]} y={P(0, -90, 0)[1] - 92} textAnchor="middle" className="svg-label strong small">{stations[i].name}</text>
    </g>
  )
}

export function Ch02Problem() {
  const [hover, setHover] = useState<number | null>(null)
  const [openCase, setOpenCase] = useState<string | null>(null)
  const last = st(stations.length - 1)

  const build: Build = (tl, q) => {
    tl.from(q('.ctx-list li'), { opacity: 0, x: -14, stagger: 0.08, duration: 0.4 }, 0)
    tl.from(q('.station'), { opacity: 0, y: 30, stagger: 0.1, duration: 0.5 }, 0)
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
      <Screen hold={0.6} build={build} className="ch2a" label="Chapter 02 assembly line">
        <div className="ch-layout two-col">
          <div className="ch-copy">
            <ChapterHead n="02" kicker="The hidden cost of procurement" title={<>The bottleneck isn't just the work. <em>It's the wait between the work.</em></>} />
            <p className="body">Supplier selection involves several departmental responsibilities. Each one is reasonable on its own. Run as handoffs, they create repeated checks, messages back and forth, and approval queues.</p>
            <ol className="ctx-list">
              {stations.map((s, i) => (
                <li key={s.id} className={hover === i ? 'on' : ''} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>{s.name}
                </li>
              ))}
            </ol>
            <p className="small muted">Not every organization runs these steps strictly in sequence. The line shows how tasks that could run independently still wait when work moves by handoff.</p>
          </div>

          <div className="scene line-scene">
            <svg viewBox="0 0 1100 640" role="img" aria-label="A supplier quotation travels through six departmental stations, collecting documents and waiting periods at each handoff">
              <IsoDefs id="p" />
              <g transform={`translate(${ORIGIN.x} ${ORIGIN.y})`}>
                <FloorGrid size={900} step={75} x={-90} y={-200} />
                <Box x={-90} y={-30} w={SPACING * 5 + 180} d={56} h={10} t="neutral" />
                {Array.from({ length: 16 }, (_, i) => {
                  const [a, b] = P(-80 + i * 60, -2, 10)
                  return <line key={i} x1={a} y1={b} x2={a - 24} y2={b + 14} stroke="#202536" strokeOpacity={0.1} />
                })}
              </g>
              {stations.map((s, i) => {
                const p = st(i)
                return (
                  <g key={s.id} transform={`translate(${p.x} ${p.y})`}>
                    <g
                      className={`station hot ${hover === i ? 'is-hover' : ''}`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${s.name}: ${s.role}`}
                      onMouseEnter={() => setHover(i)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                    >
                      <StationObj i={i} hot={hover === i} />
                    </g>
                    <g className={`pile-${i}`}>
                      <Stack x={34} y={40} n={2 + i} w={34} d={44} />
                    </g>
                    <g className={`wait-${i}`} transform="translate(122 -50)">
                      <Cylinder r={13} h={8} t="amber" />
                      <text x={0} y={-24} textAnchor="middle" className="svg-label wait">+{s.waitDays}d wait</text>
                    </g>
                    {i > 0 && (
                      <g className={`recheck-${i}`} transform="translate(30 -4)">
                        <rect x={-34} y={-11} width={68} height={20} rx={10} fill="#fff" stroke={palette.amber} />
                        <text x={0} y={3} textAnchor="middle" className="svg-label tiny">re-verify</text>
                      </g>
                    )}
                  </g>
                )
              })}
              <g transform={`translate(${last.x} ${last.y})`}>
                <g className="quote-doc">
                  <Sheet x={-20} y={-24} z={12} w={36} d={46} lines={3} accent={palette.blue} />
                </g>
              </g>
            </svg>
            {hover !== null && (
              <div className="tip" style={{ left: `${(st(hover).x / 1100) * 100}%`, top: `${((st(hover).y - 210) / 640) * 100}%` }} role="tooltip">
                <strong>{stations[hover].name}</strong>
                <span>{stations[hover].role}</span>
              </div>
            )}
          </div>
        </div>

        <div className="timeline-strip">
          <div className="tl-head">
            <span className="mono small">Illustrative timeline</span>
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
                  <button type="button" className="exhibit-hit" aria-expanded={open} onClick={() => setOpenCase(open ? null : r.id)}>
                    <svg className="exhibit-ill" viewBox="-130 -170 260 210" aria-hidden>
                      <IsoDefs id={`e${i}`} />
                      {i === 0 && (
                        <g>
                          <Shadow x={-40} y={-50} w={80} d={100} />
                          {Array.from({ length: 12 }, (_, k) => <Box key={k} x={-40} y={-50} z={k * 9} w={80} d={100} h={6} t={k === 11 ? 'amber' : 'paper'} />)}
                        </g>
                      )}
                      {i === 1 && (
                        <g>
                          {[[-50, -10, 9], [0, -30, 12], [40, 20, 6], [-10, 40, 4]].map(([x, y, n], k) => (
                            <g key={k}>{Array.from({ length: n }, (_, j) => <Cylinder key={j} cx={x} cy={y} z={j * 9} r={22} h={7} t={j === n - 1 ? 'amber' : 'sand'} />)}</g>
                          ))}
                        </g>
                      )}
                      {i === 2 && (
                        <g>
                          {[[-60, -20], [-10, -60], [20, 20], [70, -20]].map(([x, y], k) => (
                            <Cylinder key={k} cx={x} cy={y} r={20} h={k < 2 ? 110 : 80} t={k === 0 || k === 1 ? 'amber' : 'neutral'} rings={3} />
                          ))}
                        </g>
                      )}
                    </svg>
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
