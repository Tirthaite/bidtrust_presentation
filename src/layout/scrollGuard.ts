/**
 * Keeps inner scrolling separate from chapter navigation.
 *
 * On desktop the window scroll position drives the horizontal chapter track.
 * When a wheel gesture reaches the end of an inner scroll region it would
 * normally chain to the window, so one flick of a trackpad could jump the
 * presentation to another chapter.
 *
 * A gesture is a run of wheel events with no pause longer than GAP_MS. If a
 * gesture scrolled an inner region, the rest of that gesture (including the
 * inertia tail) stays with the region. A new gesture that starts at the end of
 * a region chains as usual, so the page is never trapped.
 */
const GAP_MS = 140

export function installScrollGuard(): () => void {
  let last = 0
  let innerGesture = false
  const region = (target: EventTarget | null): HTMLElement | null => {
    for (let a = target instanceof Element ? target : null; a && !a.classList.contains('story'); a = a.parentElement) {
      const cs = getComputedStyle(a)
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && a.scrollHeight > a.clientHeight + 1) return a as HTMLElement
    }
    return null
  }
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || !document.querySelector('.layout-horizontal')) return
    const now = performance.now()
    if (now - last > GAP_MS) innerGesture = false // a pause starts a new gesture
    last = now
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    const r = region(e.target)
    if (!r) { innerGesture = false; return }
    const up = e.deltaY < 0
    const canScroll = up ? r.scrollTop > 0 : r.scrollTop + r.clientHeight < r.scrollHeight - 1
    if (canScroll) { innerGesture = true; return }
    if (innerGesture) e.preventDefault()
  }
  window.addEventListener('wheel', onWheel, { passive: false })
  return () => window.removeEventListener('wheel', onWheel)
}

/**
 * Marks scroll regions with `can-up` / `can-down` so CSS can fade the edge that
 * still has content. Without a hint, a column that ends exactly at the bottom
 * bar looks cut off even though it scrolls.
 *
 * Keep this selector in step with the "Scroll regions" block in styles/base.css.
 */
const GRIDS = '.two-col, .three, .two-equal, .ch5-grid, .sim-layout, .calc, .impact-grid, .hero-grid, .pg'
const REGIONS = `.layout-horizontal :is(${GRIDS}) > :not(.scene), .layout-horizontal :is(.exhibits, .specimens, .metrics), .layout-horizontal .json`

export function installRegionHints(): () => void {
  const update = (el: Element) => {
    const e = el as HTMLElement
    const up = e.scrollTop > 2
    const down = e.scrollTop + e.clientHeight < e.scrollHeight - 2
    e.classList.toggle('can-up', up)
    e.classList.toggle('can-down', down)
  }
  const all = () => document.querySelectorAll(REGIONS).forEach(update)
  let raf = 0
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(all) }
  const onScroll = (e: Event) => { if (e.target instanceof Element && e.target.matches(REGIONS)) update(e.target) }
  const mo = new MutationObserver(schedule)
  const story = document.querySelector('.story')
  if (story) mo.observe(story, { childList: true, subtree: true, characterData: true })
  document.addEventListener('scroll', onScroll, { capture: true, passive: true })
  window.addEventListener('resize', schedule)
  const settle = window.setTimeout(all, 600)
  all()
  return () => {
    mo.disconnect(); cancelAnimationFrame(raf); clearTimeout(settle)
    document.removeEventListener('scroll', onScroll, { capture: true })
    window.removeEventListener('resize', schedule)
  }
}
