/**
 * Full-screen, scroll-snapped deck for the mentor presentation.
 *
 * Each slide owns a GSAP timeline (authored with from-tweens, so the DOM's
 * natural state is the finished state). The timeline plays when the slide
 * enters view, and resets once the slide has fully left, so returning to a
 * slide replays its story. Reduced motion jumps every timeline to its end.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ChevronDown, ChevronUp, Maximize, Minimize, ArrowLeft } from 'lucide-react'
import { BrandMark, toggleFullscreen } from '../components/Hud'
import { slides } from './data'
import { Ambience } from './art/ambience'

gsap.registerPlugin(MotionPathPlugin)

export type Q = (selector: string) => Element[]
export type Build = (tl: gsap.core.Timeline, q: Q) => void

const reducedQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

interface DeckCtx { reduced: boolean; active: number; register: (i: number, el: HTMLElement | null) => void }
const Ctx = createContext<DeckCtx>({ reduced: false, active: 0, register: () => {} })

export function Deck({ children }: { children: ReactNode }) {
  const deck = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLElement | null)[]>([])
  const target = useRef(0)
  const [active, setActive] = useState(0)
  const [fs, setFs] = useState(false)
  const [reduced, setReduced] = useState(() => !!reducedQuery?.matches)

  useEffect(() => {
    const on = () => setReduced(!!reducedQuery?.matches)
    reducedQuery?.addEventListener('change', on)
    return () => reducedQuery?.removeEventListener('change', on)
  }, [])

  const register = useCallback((i: number, el: HTMLElement | null) => { els.current[i] = el }, [])

  const goTo = useCallback((i: number) => {
    const n = Math.max(0, Math.min(slides.length - 1, i))
    target.current = n
    const el = els.current[n]
    if (!el || !deck.current) return
    deck.current.scrollTo({ top: el.offsetTop, behavior: reduced ? 'auto' : 'smooth' })
    if (location.hash.slice(1) !== slides[n].slug) history.replaceState(null, '', `#${slides[n].slug}`)
  }, [reduced])

  // Active slide = the one nearest the top of the deck viewport.
  useEffect(() => {
    const d = deck.current!
    let raf = 0
    let settle = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const i = Math.round(d.scrollTop / Math.max(1, d.clientHeight))
        const idx = Math.max(0, Math.min(slides.length - 1, i))
        setActive(idx)
        d.parentElement?.style.setProperty('--progress', String(d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight)))
      })
      // Once scrolling settles, keyboard navigation continues from where the visitor actually is.
      clearTimeout(settle)
      settle = window.setTimeout(() => {
        target.current = Math.round(d.scrollTop / Math.max(1, d.clientHeight))
        const s = slides[target.current]
        if (s && location.hash.slice(1) !== s.slug) history.replaceState(null, '', `#${s.slug}`)
      }, 160)
    }
    d.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => d.removeEventListener('scroll', onScroll)
  }, [])

  // Deep link (#slug) on load.
  useLayoutEffect(() => {
    const i = slides.findIndex((s) => s.slug === location.hash.slice(1))
    if (i > 0 && els.current[i] && deck.current) {
      deck.current.scrollTop = els.current[i]!.offsetTop
      target.current = i
    }
  }, [])

  // Keyboard navigation.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return
      const k = e.key
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) { e.preventDefault(); goTo(target.current + 1) }
      else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { e.preventDefault(); goTo(target.current - 1) }
      else if (k === 'Home') { e.preventDefault(); goTo(0) }
      else if (k === 'End') { e.preventDefault(); goTo(slides.length - 1) }
      else if (k === 'f' || k === 'F') toggleFullscreen()
      else if (/^[1-6]$/.test(k)) goTo(Number(k) - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goTo])

  // Ambient backdrop stage (1600 × 900) scales to cover the viewport.
  useEffect(() => {
    const set = () => document.documentElement.style.setProperty('--amb-k', String(Math.max(innerWidth / 1600, innerHeight / 900)))
    set()
    addEventListener('resize', set)
    return () => removeEventListener('resize', set)
  }, [])

  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const s = slides[active]
  return (
    <Ctx.Provider value={{ reduced, active, register }}>
      <div className={`m-app ${fs ? 'is-fs' : ''} ${reduced ? 'is-reduced' : ''}`} style={{ '--slide-bg': s.bg } as CSSProperties}>
        <header className="m-bar">
          <a className="brand" href="../" title="Back to the full presentation">
            <BrandMark />
            <span className="brand-name">BidTrust AI</span>
          </a>
          <span className="m-bar-tag mono">For Mentors</span>
          <div className="m-bar-right">
            <a className="m-back" href="../"><ArrowLeft size={15} aria-hidden /> <span>Full presentation</span></a>
            <button type="button" className="icon-btn" onClick={toggleFullscreen} title="Fullscreen (F)" aria-label={fs ? 'Exit fullscreen' : 'Enter fullscreen'}>{fs ? <Minimize size={17} /> : <Maximize size={17} />}</button>
          </div>
        </header>

        <div ref={deck} className="m-deck" id="main">{children}</div>

        <nav className="m-rail" aria-label="Presentation progress">
          <button type="button" className="m-rail-btn" onClick={() => goTo(target.current - 1)} aria-label="Previous section" disabled={active === 0}><ChevronUp size={16} /></button>
          <ol>
            {slides.map((sl, i) => (
              <li key={sl.slug}>
                <a href={`#${sl.slug}`} className={`m-rail-dot ${i === active ? 'on' : ''} ${i < active ? 'done' : ''} ${i === slides.length - 1 ? 'is-live' : ''}`} aria-current={i === active ? 'step' : undefined} onClick={(e) => { e.preventDefault(); goTo(i) }}>
                  <span className="m-rail-n mono">{i === slides.length - 1 ? 'Live' : String(i + 1).padStart(2, '0')}</span>
                  <span className="m-rail-t">{sl.short}</span>
                </a>
              </li>
            ))}
          </ol>
          <button type="button" className="m-rail-btn" onClick={() => goTo(target.current + 1)} aria-label="Next section" disabled={active === slides.length - 1}><ChevronDown size={16} /></button>
        </nav>
        <div className="m-progress" aria-hidden><span /></div>
        <div className="m-count mono" aria-live="polite">{active < slides.length - 1 ? <><b>{String(active + 1).padStart(2, '0')}</b> / 05</> : <b>Live demo</b>}</div>
      </div>
    </Ctx.Provider>
  )
}

/** One full-screen section with an entry timeline. */
export function Slide({ index, build, className = '', label, children }: { index: number; build?: Build; className?: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const { reduced, active, register } = useContext(Ctx)
  const buildRef = useRef(build)
  buildRef.current = build
  // play() is set by the layout effect below; the deck's active index and the observer both call it.
  const play = useRef<() => void>(() => {})

  useLayoutEffect(() => {
    register(index, ref.current)
    return () => register(index, null)
  }, [index, register])

  useLayoutEffect(() => {
    const el = ref.current!
    const svgs = () => [...el.querySelectorAll<SVGSVGElement>('svg.m-svg')]
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el)
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 0.7 } })
      // Shared entry: kicker, headline lines, then the illustration settles in.
      const from = (sel: string, vars: gsap.TweenVars, at: number) => { const t = q(sel); if (t.length) tl.from(t, vars, at) }
      // Typography enters in reading order: identifier, headline, description; each key item with its element.
      from('.m-head .kicker', { y: 14, opacity: 0, duration: 0.45 }, 0)
      from('.m-head .m-line', { y: 30, opacity: 0, stagger: 0.12, duration: 0.7, ease: 'power3.out' }, 0.12)
      from('.m-head .m-extra', { y: 16, opacity: 0, duration: 0.5 }, 0.45)
      from('.m-head .m-desc', { y: 10, opacity: 0, duration: 0.7, ease: 'power2.out' }, 0.55)
      q('.m-key li').forEach((li, k) => { const at = Number((li as HTMLElement).dataset.at); tl.from(li, { opacity: 0, x: -8, duration: 0.35 }, Number.isFinite(at) && (li as HTMLElement).dataset.at !== '' ? at : 0.8 + k * 0.08) })
      from('.m-art', { y: 34, scale: 0.97, transformOrigin: '50% 60%', duration: 0.9, ease: 'power3.out' }, 0.05)
      from('.m-deco', { opacity: 0, duration: 1.2, ease: 'power1.out' }, 0.25)
      from('.m-frame .c', { opacity: 0, scale: 0.6, stagger: 0.05, duration: 0.5 }, 0.1)
      from('.m-bgnum', { opacity: 0, x: 30, duration: 1.1, ease: 'power3.out' }, 0.1)
      from('.m-ambience', { opacity: 0, duration: 1.4, ease: 'power1.out' }, 0)
      from('.m-topline, .m-ruler', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.1, ease: 'power3.inOut' }, 0.05)
      buildRef.current?.(tl, q)
      if (reduced) { tl.progress(1); return }

      let played = false
      play.current = () => {
        if (played) return
        played = true
        el.classList.add('is-on')
        el.classList.remove('is-offscreen')
        svgs().forEach((s) => s.unpauseAnimations?.())
        tl.restart()
      }
      if (el.getBoundingClientRect().top < innerHeight * 0.5 && el.getBoundingClientRect().bottom > innerHeight * 0.5) play.current()
      // The observer resets a slide once it has fully left, and backs up the active-index trigger.
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.45) play.current()
          else if (e.intersectionRatio === 0 && !e.isIntersecting) {
            played = false
            el.classList.remove('is-on')
            el.classList.add('is-offscreen')
            svgs().forEach((s) => s.pauseAnimations?.())
            tl.pause(0)
          }
        }
      }, { threshold: [0, 0.45] })
      io.observe(el)
      return () => { io.disconnect(); play.current = () => {} }
    }, el)
    return () => ctx.revert()
  }, [reduced])

  // Primary trigger: the deck's active slide (updated on every scroll frame).
  useEffect(() => { if (active === index) play.current() }, [active, index])

  return (
    <section ref={ref} id={slides[index].slug} className={`m-slide is-offscreen ${className}`} style={{ '--bg': slides[index].bg } as CSSProperties} aria-label={label}>
      <div className="m-frame" aria-hidden style={{ '--at': index / (slides.length - 1) } as CSSProperties}>
        <Ambience slug={slides[index].slug} />
        <span className="m-topline"><b /></span>
        <i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />
        <span className="m-bgnum">{index < slides.length - 1 ? String(index + 1).padStart(2, '0') : 'Live'}</span>
        <span className="m-ruler"><b /><em /></span>
      </div>
      {children}
    </section>
  )
}

export type KeyTone = 'coral' | 'blue' | 'violet' | 'mint' | 'amber' | 'slate'
export interface KeyItem { tone: KeyTone; label: string; /** Timeline position (s) at which the matching element appears. */ at?: number }

/**
 * Editorial header: section identifier, headline (lines may carry accent spans),
 * a short supporting description and an optional colour key.
 * `layout`: 'side' puts description and key in a right-hand column beside the
 * headline (keeps the illustration tall); 'below' stacks them; 'center' centres all.
 */
export function Head({ n, kicker, lines, accent, lineClass = [], desc, keys, layout = 'side', children }: { n: string; kicker: string; lines: ReactNode[]; accent?: number; lineClass?: string[]; desc?: ReactNode; keys?: KeyItem[]; layout?: 'side' | 'below' | 'center' | 'split'; children?: ReactNode }) {
  const keyList = keys && (
    <ul className="m-key" aria-label="Colour key">
      {keys.map((k) => <li key={k.label} data-at={k.at ?? ''}><i className={`sw ${k.tone}`} aria-hidden />{k.label}</li>)}
    </ul>
  )
  if (layout === 'split') {
    // Headline beside the description; supporting figures beside the colour key.
    return (
      <header className="m-head is-split has-aside">
        <div className="m-head-main">
          <div className="kicker"><span className="kicker-n">{n}</span><span>{kicker}</span></div>
          <h2 className="m-h">{lines.map((l, i) => <span key={i} className={`m-line ${accent === i ? 'is-accent' : ''} ${lineClass[i] ?? ''}`}>{l}</span>)}</h2>
        </div>
        {desc && <p className="m-desc">{desc}</p>}
        {children && <div className="m-extra">{children}</div>}
        {keyList}
      </header>
    )
  }
  const aside = (desc || keys) && (
    <div className="m-aside">
      {desc && <p className="m-desc">{desc}</p>}
      {keys && (
        <ul className="m-key" aria-label="Colour key">
          {keys.map((k) => <li key={k.label} data-at={k.at ?? ''}><i className={`sw ${k.tone}`} aria-hidden />{k.label}</li>)}
        </ul>
      )}
    </div>
  )
  return (
    <header className={`m-head is-${layout} ${aside ? 'has-aside' : ''}`}>
      <div className="m-head-main">
        <div className="kicker"><span className="kicker-n">{n}</span><span>{kicker}</span></div>
        <h2 className="m-h">{lines.map((l, i) => <span key={i} className={`m-line ${accent === i ? 'is-accent' : ''} ${lineClass[i] ?? ''}`}>{l}</span>)}</h2>
        {children && <div className="m-extra">{children}</div>}
      </div>
      {aside}
    </header>
  )
}
