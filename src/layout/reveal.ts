/**
 * Bring an element into view inside the region that scrolls it, keeping it
 * clear of the fixed bars (and of the Judge Mode player, when open).
 *
 * Only the nearest *inner* scroll region is moved. The window itself is the
 * chapter navigator on desktop, so it is never scrolled from here.
 */
import { useEffect, type RefObject } from 'react'
import { readSafeArea } from './safeArea'

const MARGIN = 14

export function scrollRegionOf(el: Element | null): HTMLElement | null {
  for (let a = el?.parentElement ?? null; a && !a.classList.contains('stage'); a = a.parentElement) {
    const cs = getComputedStyle(a)
    if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && a.scrollHeight > a.clientHeight + 1) return a
  }
  return null
}

/** Bottom edge (viewport px) that content must stay above. */
function bottomLimit(): number {
  let limit = readSafeArea().bottom
  const bar = document.querySelector('.judge-bar, .judge-resume')
  if (bar) limit = Math.min(limit, bar.getBoundingClientRect().top)
  return limit - MARGIN
}

export function revealInView(el: Element | null, behavior: ScrollBehavior = 'smooth') {
  if (!el) return
  const region = scrollRegionOf(el)
  if (!region) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const rr = region.getBoundingClientRect()
  const er = el.getBoundingClientRect()
  const top = Math.max(rr.top, readSafeArea().top) + MARGIN
  const bottom = Math.min(rr.bottom - MARGIN, bottomLimit())
  let delta = 0
  if (er.height > bottom - top || er.top < top) delta = er.top - top // taller than the window: align its start
  else if (er.bottom > bottom) delta = er.bottom - bottom
  if (Math.abs(delta) < 1) return
  region.scrollTo({ top: region.scrollTop + delta, behavior: reduce ? 'auto' : behavior })
}

/** Reveal `ref` after it appears or opens (waits one frame for layout). */
export function useRevealOnOpen(open: boolean, ref: RefObject<Element | null>) {
  useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => revealInView(ref.current)))
    return () => cancelAnimationFrame(id)
  }, [open, ref])
}
