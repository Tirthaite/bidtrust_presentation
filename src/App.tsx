import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { StoreProvider, useStore, type Layout } from './state/store'
import { nav, slugToIndex } from './state/nav'
import { judge } from './state/judge'
import { useSafeArea } from './layout/safeArea'
import { installRegionHints, installScrollGuard } from './layout/scrollGuard'
import { chapters } from './data/chapters'
import { Hud, PresenterBar, toggleFullscreen } from './components/Hud'
import { EvidenceDrawer, Inspector } from './components/Overlays'
import { JudgeMode } from './components/presentation/JudgeMode'
import { Ch01Intro } from './chapters/Ch01Intro'
import { Ch02Problem } from './chapters/Ch02Problem'
import { Ch03Agents } from './chapters/Ch03Agents'
import { Ch04Multimodal } from './chapters/Ch04Multimodal'
import { Ch05Retrieval } from './chapters/Ch05Retrieval'
import { Ch06Demo } from './chapters/Ch06Demo'
import { Ch07Impact } from './chapters/Ch07Impact'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

/** Vertical scroll pixels per horizontal pixel. Below 1 = less scrolling. */
const SCROLL_RATIO = 0.8
const HUD_TOP = 64

const CHAPTER_COMPONENTS = [Ch01Intro, Ch02Problem, Ch03Agents, Ch04Multimodal, Ch05Retrieval, Ch06Demo, Ch07Impact]

const detectLayout = (reduced: boolean): Layout => {
  if (reduced) return 'static'
  return window.innerWidth >= 1024 && window.innerHeight >= 620 ? 'horizontal' : 'vertical'
}

function Story() {
  const { layout, setLayout, containerTween, bumpLayout, layoutVersion, reducedMotion, setActive, active, presenter, setPresenter, openDrawer, closeDrawer, drawer, mode, setMode, resetDemo, inspect } = useStore()
  const storyRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const didDeepLink = useRef(false)

  // Measured header/footer sizes feed every layout rule; inner scrolling never leaks into chapter navigation.
  useSafeArea()
  useEffect(() => installScrollGuard(), [])
  useEffect(() => installRegionHints(), [layout])

  // Pick layout from viewport + motion preference; re-evaluate on resize.
  useLayoutEffect(() => {
    setLayout(detectLayout(reducedMotion))
    let t = 0
    const onResize = () => {
      clearTimeout(t)
      t = window.setTimeout(() => setLayout(detectLayout(reducedMotion)), 200)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [reducedMotion, setLayout])

  // Horizontal container tween (desktop).
  useLayoutEffect(() => {
    if (layout === 'pending') return
    const track = trackRef.current!
    let tween: ReturnType<typeof gsap.to> | null = null
    if (layout === 'horizontal') {
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth)
      tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: storyRef.current,
          pin: true,
          scrub: 0.6,
          start: 'top top',
          end: () => `+=${dist() * SCROLL_RATIO}`,
          invalidateOnRefresh: true,
        },
      })
      containerTween.current = tween
    } else {
      containerTween.current = null
    }
    bumpLayout()
    return () => {
      tween?.scrollTrigger?.kill()
      tween?.kill()
      gsap.set(track, { clearProps: 'transform' })
      containerTween.current = null
    }
  }, [layout, containerTween, bumpLayout])

  // Refresh once every Screen has registered its triggers, then apply deep link.
  useEffect(() => {
    if (layout === 'pending') return
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (!didDeepLink.current) {
        didDeepLink.current = true
        const i = slugToIndex(location.hash.slice(1))
        if (i > 0) nav.goTo(i, true)
      }
    })
    return () => cancelAnimationFrame(id)
  }, [layout, layoutVersion])

  // Navigation implementation.
  useEffect(() => {
    const yFor = (i: number) => {
      const el = document.getElementById(chapters[i].slug)
      if (!el) return 0
      const tw = containerTween.current
      if (layout === 'horizontal' && tw?.scrollTrigger) {
        const st = tw.scrollTrigger
        const dist = Math.max(1, trackRef.current!.scrollWidth - window.innerWidth)
        return st.start + (Math.min(el.offsetLeft, dist) / dist) * (st.end - st.start)
      }
      return el.getBoundingClientRect().top + window.scrollY - HUD_TOP
    }
    nav.goTo = (i, instant) => {
      const idx = Math.max(0, Math.min(chapters.length - 1, i))
      window.scrollTo({ top: yFor(idx) + 2, behavior: instant || reducedMotion ? 'auto' : 'smooth' })
    }
    nav.next = () => nav.goTo(active + 1)
    nav.prev = () => nav.goTo(active - 1)
    nav.replay = () => {
      resetDemo()
      inspect(null)
      nav.goTo(0)
    }
  }, [layout, active, reducedMotion, containerTween, resetDemo, inspect])

  // Active chapter tracking + deep link hash update.
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        let idx = 0
        const st = containerTween.current?.scrollTrigger
        // Horizontal: derive track offset from scroll position, since the
        // smoothed scrub moves the track after the scroll event fires.
        const offset = layout === 'horizontal' && st ? (window.scrollY - st.start) / SCROLL_RATIO : 0
        chapters.forEach((c, i) => {
          const el = document.getElementById(c.slug)
          if (!el) return
          if (layout === 'horizontal') {
            if (el.offsetLeft <= offset + window.innerWidth * 0.5) idx = i
          } else if (el.getBoundingClientRect().top <= window.innerHeight * 0.4) idx = i
        })
        setActive(idx)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [layout, layoutVersion, setActive, containerTween])

  useEffect(() => {
    if (!didDeepLink.current) return
    const slug = chapters[active].slug
    if (location.hash.slice(1) !== slug) history.replaceState(null, '', `#${slug}`)
  }, [active])

  // Browser back/forward or manual hash edits.
  useEffect(() => {
    const onHash = () => {
      const i = slugToIndex(location.hash.slice(1))
      if (i >= 0 && i !== active) nav.goTo(i)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [active])

  // Keyboard navigation. Arrow up/down and space keep their native scrolling.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key
      if (k === 'ArrowRight') { e.preventDefault(); nav.next() }
      else if (k === 'ArrowLeft') { e.preventDefault(); nav.prev() }
      else if (/^[1-7]$/.test(k)) nav.goTo(Number(k) - 1)
      else if (k === 'p' || k === 'P') setPresenter(!presenter)
      else if (k === 'f' || k === 'F') toggleFullscreen()
      else if (k === 'e' || k === 'E') (drawer.open ? closeDrawer() : openDrawer())
      else if (k === 'm' || k === 'M') setMode(mode === 'business' ? 'engineering' : 'business')
      else if (k === 'Escape') closeDrawer()
      else if (k === 'j' || k === 'J') judge.start({ chapter: active })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [presenter, setPresenter, drawer.open, closeDrawer, openDrawer, mode, setMode, active])

  // Print: jump every timeline to its final state.
  useEffect(() => {
    const before = () => ScrollTrigger.getAll().forEach((st) => st.animation && st !== containerTween.current?.scrollTrigger && st.animation.progress(1))
    const after = () => ScrollTrigger.refresh()
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [containerTween])

  return (
    <div className={`app layout-${layout} ${presenter ? 'is-presenter' : ''}`}>
      <a className="skip" href="#intro">Skip to content</a>
      <Hud />
      <main ref={storyRef} className="story" id="main">
        <div ref={trackRef} className="track">
          {chapters.map((c, i) => {
            const C = CHAPTER_COMPONENTS[i]
            const prev = chapters[i - 1]?.bg ?? c.bg
            return (
              <section key={c.id} id={c.slug} className={`chapter chapter-${i + 1}`} style={{ '--bg': c.bg, '--prev': prev } as CSSProperties} aria-label={`Chapter ${c.number}: ${c.title}`}>
                <C />
              </section>
            )
          })}
        </div>
      </main>
      <PresenterBar />
      <Inspector />
      <EvidenceDrawer />
      <JudgeMode />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Story />
    </StoreProvider>
  )
}
