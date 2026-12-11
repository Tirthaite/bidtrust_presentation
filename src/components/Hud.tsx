import { useEffect, useState } from 'react'
import { Clapperboard, GraduationCap, BookOpen, Maximize, Minimize, Presentation, Printer, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react'
import { chapters } from '../data/chapters'
import { useStore } from '../state/store'
import { nav } from '../state/nav'
import { Segmented } from './ui'
import { judge } from '../state/judge'

export const toggleFullscreen = () => {
  if (document.fullscreenElement) document.exitFullscreen?.()
  else document.documentElement.requestFullscreen?.().catch(() => {})
}

export function Hud() {
  const { active, mode, setMode, openDrawer, presenter, setPresenter } = useStore()
  const [fs, setFs] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        setProgress(max > 0 ? window.scrollY / max : 0)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      document.removeEventListener('fullscreenchange', onFs)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const ch = chapters[active]
  return (
    <>
      <header className="hud-top" role="banner">
        <a className="brand" href="#intro" onClick={(e) => { e.preventDefault(); nav.goTo(0) }}>
          <BrandMark />
          <span className="brand-name">BidTrust AI</span>
        </a>
        <div className="hud-chapter" aria-live="polite">
          <span className="mono">{ch.number}</span>
          <span>{ch.title}</span>
        </div>
        <div className="hud-actions">
          <a className="mentors-link nb-btn" href="./mentors/" aria-label="For Mentors" title="Short presentation for Infer-a-Thon mentors"><GraduationCap size={15} aria-hidden /> <span>For Mentors</span></a>
          <button type="button" className="judge-start nb-btn" onClick={() => judge.start({ chapter: active })} title="Start Judge Mode from this chapter (J)"><Clapperboard size={15} /> <span>Judge Mode</span></button>
          <Segmented label="Explanation mode" value={mode} onChange={setMode} options={[{ value: 'business', label: 'Business' }, { value: 'engineering', label: 'Engineering' }]} />
          <button type="button" className="icon-btn" onClick={() => openDrawer()} title="Research & evidence (E)" aria-label="Open research and evidence drawer"><BookOpen size={17} /></button>
          <button type="button" className={`icon-btn ${presenter ? 'on' : ''}`} onClick={() => setPresenter(!presenter)} title="Presenter mode (P)" aria-label="Toggle presenter mode" aria-pressed={presenter}><Presentation size={17} /></button>
          <button type="button" className="icon-btn" onClick={toggleFullscreen} title="Fullscreen (F)" aria-label="Toggle fullscreen">{fs ? <Minimize size={17} /> : <Maximize size={17} />}</button>
          <button type="button" className="icon-btn" onClick={() => window.print()} title="Print static presentation" aria-label="Print static presentation"><Printer size={17} /></button>
        </div>
      </header>

      <nav className="hud-bottom" aria-label="Chapters">
        <div className="engine-motif" data-ch={active}>
          <MiniEngine dim={active === 1} />
          <div>
            <div className="mono motif-k">SUPERLINKED SIE</div>
            <div className="motif-s">{ch.engineState}</div>
          </div>
        </div>
        <ol className="rail">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <a href={`#${c.slug}`} className={`rail-item ${i === active ? 'on' : ''} ${i < active ? 'done' : ''}`} aria-current={i === active ? 'step' : undefined} onClick={(e) => { e.preventDefault(); nav.goTo(i) }}>
                <span className="rail-n mono">{c.number}</span>
                <span className="rail-t">{c.short}</span>
              </a>
            </li>
          ))}
          <span className="rail-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
        </ol>
        <div className="hud-keys">
          <button type="button" className="icon-btn" onClick={() => nav.prev()} aria-label="Previous chapter"><ChevronLeft size={16} /></button>
          <button type="button" className="icon-btn" onClick={() => nav.next()} aria-label="Next chapter"><ChevronRight size={16} /></button>
        </div>
      </nav>
    </>
  )
}

export function PresenterBar() {
  const { presenter, setPresenter, active } = useStore()
  const [start] = useState(() => Date.now())
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!presenter) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [presenter])
  if (!presenter) return null
  const s = Math.floor((now - start) / 1000)
  const ch = chapters[active]
  return (
    <aside className="presenter" aria-label="Presenter notes">
      <div className="presenter-meta">
        <span className="mono">{ch.number} / 07</span>
        <span className="mono">{String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}</span>
      </div>
      <ul>{ch.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      <div className="presenter-ctl">
        <button type="button" onClick={() => nav.prev()}><ChevronLeft size={15} /> Prev</button>
        <button type="button" onClick={() => nav.next()}>Next <ChevronRight size={15} /></button>
        <button type="button" onClick={() => nav.replay()}><RotateCcw size={14} /> Restart</button>
        <button type="button" onClick={() => setPresenter(false)} aria-label="Exit presenter mode"><X size={15} /></button>
      </div>
    </aside>
  )
}

export function BrandMark() {
  return (
    <svg width="28" height="28" viewBox="-16 -20 32 34" aria-hidden>
      <polygon points="0,-16 14,-8 0,0 -14,-8" fill="#F8B3A4" />
      <polygon points="-14,-8 0,0 0,12 -14,4" fill="#F26B4E" />
      <polygon points="14,-8 0,0 0,12 14,4" fill="#D8553B" />
      <polygon points="0,-11 6,-8 0,-5 -6,-8" fill="#fff" />
    </svg>
  )
}

function MiniEngine({ dim }: { dim: boolean }) {
  return (
    <svg width="38" height="34" viewBox="-22 -26 44 40" aria-hidden className={`mini-engine ${dim ? 'dim' : ''}`}>
      <polygon points="0,-6 20,4 0,14 -20,4" fill="#EADCCF" />
      <polygon points="0,-16 13,-9 0,-2 -13,-9" fill="#F8B3A4" />
      <polygon points="-13,-9 0,-2 0,8 -13,1" fill="#F26B4E" />
      <polygon points="13,-9 0,-2 0,8 13,1" fill="#D8553B" />
      <ellipse className="mini-core" cx="0" cy="-18" rx="6" ry="3.5" fill="#F26B4E" />
    </svg>
  )
}
