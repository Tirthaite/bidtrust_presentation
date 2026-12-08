import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { useStore } from '../state/store'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

export type Q = (selector: string) => Element[]
export type Build = (tl: gsap.core.Timeline, q: Q) => void

interface ScreenProps {
  /** Stage width in viewport widths. */
  width?: number
  /**
   * Extra horizontal scroll (in viewport widths) during which the stage stays
   * in place while its timeline plays. Desktop horizontal layout only.
   */
  hold?: number
  build?: Build
  /**
   * Selector for explanatory copy (headings, lists) that should be readable whenever the screen is on
   * view. It is revealed once, the first time the screen comes into view, instead of being scrubbed:
   * direct links, Judge Mode jumps and reverse scrolling therefore never land on half-faded text.
   */
  reveal?: string
  onProgress?: (p: number) => void
  className?: string
  label?: string
  children: ReactNode
}

/**
 * One viewport-sized storytelling screen. Owns a GSAP timeline that is
 * scrubbed by the horizontal container scroll (desktop), played on enter
 * (mobile vertical) or jumped to its final state (reduced motion / print).
 * Animations must be authored with `from` / `fromTo` so the DOM's natural
 * state is the completed state.
 *
 * Visibility rule for builds: illustrated components (stations, engine, gates,
 * modules, documents, slabs) enter with motion only, never with opacity or
 * CSS-filter tweens. A scrubbed timeline is shown at every progress value,
 * including 0, so any fade on a component leaves it washed out whenever a
 * visitor arrives mid-sequence; `filter` tweens also cannot interpolate back to
 * `none` and stay stuck. Connectors keep at least 0.4 opacity, unless the
 * objects they join are still moving into place (then they appear on arrival).
 * Only labels, notes, travelling tokens and such connectors may fade fully.
 */
export function Screen({ width = 1, hold = 0, build, reveal, onProgress, className = '', label, children }: ScreenProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { layout, containerTween, layoutVersion } = useStore()
  const buildRef = useRef(build)
  const progressRef = useRef(onProgress)
  buildRef.current = build
  progressRef.current = onProgress

  useLayoutEffect(() => {
    if (layout === 'pending') return
    if (layout === 'horizontal' && !containerTween.current) return
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(stage.current)
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out', duration: 1 } })
      buildRef.current?.(tl, q)
      if (tl.duration() === 0) tl.to({}, { duration: 1 })
      tl.eventCallback('onUpdate', () => progressRef.current?.(tl.progress()))

      if (layout === 'static') {
        tl.progress(1)
        progressRef.current?.(1)
        return
      }
      if (reveal) {
        const intro = gsap.from(q(reveal), { opacity: 0, y: 14, stagger: 0.07, duration: 0.45, ease: 'power2.out', paused: true })
        const play = () => intro.play()
        ScrollTrigger.create({
          trigger: layout === 'horizontal' ? wrap.current : stage.current,
          containerAnimation: layout === 'horizontal' ? containerTween.current! : undefined,
          start: layout === 'horizontal' ? 'left 90%' : 'top 85%',
          end: layout === 'horizontal' ? 'right left' : 'bottom top',
          onEnter: play, onEnterBack: play, onLeave: play, onLeaveBack: () => {},
          onRefresh: (self) => { if (self.progress > 0) intro.progress(1) },
        })
      }
      if (layout === 'horizontal') {
        if (hold > 0) {
          tl.fromTo(stage.current, { x: 0 }, { x: () => window.innerWidth * hold, ease: 'none', duration: tl.duration() }, 0)
        }
        ScrollTrigger.create({
          animation: tl,
          trigger: wrap.current,
          containerAnimation: containerTween.current!,
          start: hold > 0 ? 'left left' : 'left 85%',
          end: hold > 0 ? `left -${hold * 100}%` : 'left 10%',
          scrub: true,
          invalidateOnRefresh: true,
        })
      } else {
        ScrollTrigger.create({
          animation: tl,
          trigger: stage.current,
          start: 'top 78%',
          toggleActions: 'play none none none',
        })
      }
    }, wrap)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, layoutVersion, hold])

  return (
    <div ref={wrap} className={`screen ${className}`} style={{ '--sw': width, '--hold': hold } as CSSProperties} aria-label={label}>
      <div ref={stage} className="stage">
        {children}
      </div>
    </div>
  )
}
