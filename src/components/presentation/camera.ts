/**
 * Camera, spotlight and scroll helpers for Judge Mode.
 *
 * The camera is the `.iso-camera` wrapper of a scene. Framing a component
 * scales and translates that wrapper (origin top-left) with a CSS transition,
 * dims every other `[data-focus]` group in the scene and marks the target.
 */

interface CamState { s: number; tx: number; ty: number }
const cams = new WeakMap<HTMLElement, CamState>()
let focused: { el: Element; cam: HTMLElement | null } | null = null

const camOf = (el: Element) => el.closest<HTMLElement>('.iso-camera')

function setCam(cam: HTMLElement, st: CamState) {
  cams.set(cam, st)
  cam.style.transformOrigin = '0 0'
  cam.style.transform = st.s === 1 && st.tx === 0 && st.ty === 0 ? '' : `translate(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px) scale(${st.s.toFixed(3)})`
}

export function resetCamera(cam: HTMLElement | null) {
  if (!cam) return
  setCam(cam, { s: 1, tx: 0, ty: 0 })
  cam.classList.remove('has-focus')
  cam.parentElement?.classList.remove('cam-clip')
  cam.querySelectorAll('.is-focused').forEach((n) => n.classList.remove('is-focused'))
}

export function clearFocus() {
  if (focused) resetCamera(focused.cam)
  document.querySelectorAll('.has-focus').forEach((n) => n.classList.remove('has-focus'))
  document.querySelectorAll('.is-focused').forEach((n) => n.classList.remove('is-focused'))
  focused = null
}

/** Spotlight a [data-focus] group and frame it. `zoom` is disabled on small screens. */
export function focusOn(id: string, zoom: boolean) {
  const el = document.querySelector(`[data-focus="${id}"]`)
  if (!el) return
  const cam = camOf(el)
  if (focused && focused.cam && focused.cam !== cam) resetCamera(focused.cam)
  document.querySelectorAll('.is-focused').forEach((n) => n.classList.remove('is-focused'))
  el.classList.add('is-focused')
  cam?.classList.add('has-focus')
  focused = { el, cam }
  if (!cam || !zoom) return
  const cur = cams.get(cam) ?? { s: 1, tx: 0, ty: 0 }
  const cr = cam.getBoundingClientRect()
  const tr = el.getBoundingClientRect()
  // Untransformed layout box of the camera and target position inside it.
  const W = cr.width / cur.s
  const H = cr.height / cur.s
  const lx = (tr.left - cr.left) / cur.s
  const ly = (tr.top - cr.top) / cur.s
  const bw = tr.width / cur.s
  const bh = tr.height / cur.s
  if (bw < 4 || bh < 4) return
  const s = Math.max(1, Math.min(1.35, Math.min((W * 0.72) / bw, (H * 0.72) / bh)))
  let tx = W / 2 - s * (lx + bw / 2)
  let ty = H / 2 - s * (ly + bh / 2)
  tx = Math.min(0, Math.max(W - s * W, tx))
  ty = Math.min(0, Math.max(H - s * H, ty))
  cam.parentElement?.classList.add('cam-clip')
  setCam(cam, { s, tx, ty })
}

/** Freeze in-flight camera transitions (pause). */
export function freezeCameras() {
  document.querySelectorAll<HTMLElement>('.iso-camera').forEach((c) => {
    if (!c.style.transform) return
    c.style.transition = 'none'
    c.style.transform = getComputedStyle(c).transform
  })
}
export function unfreezeCameras() {
  document.querySelectorAll<HTMLElement>('.iso-camera').forEach((c) => {
    c.style.transition = ''
    const st = cams.get(c)
    if (st) setCam(c, st)
  })
}

/* ── Scroll mapping ────────────────────────────────────────────────── */

export interface ScrollCtx {
  layout: string
  st: { start: number; end: number } | null | undefined
  track: HTMLElement | null
}

/** Window scroll position that shows `screen` at timeline progress p (0–1). */
export function scrollFor(screen: HTMLElement, p: number, ctx: ScrollCtx): number {
  const vw = window.innerWidth
  if (ctx.layout === 'horizontal' && ctx.st && ctx.track) {
    const dist = Math.max(1, ctx.track.scrollWidth - vw)
    const left = screen.getBoundingClientRect().left - ctx.track.getBoundingClientRect().left
    const hold = parseFloat(getComputedStyle(screen).getPropertyValue('--hold')) || 0
    const w = screen.offsetWidth
    let x: number
    if (hold > 0) x = left + p * hold * vw
    else x = left - 0.55 * vw + p * (0.55 * vw + Math.max(0, w - vw) / 2)
    x = Math.max(0, Math.min(dist, x))
    return ctx.st.start + (x / dist) * (ctx.st.end - ctx.st.start)
  }
  const top = screen.getBoundingClientRect().top + window.scrollY - 64
  return top + p * Math.max(0, screen.offsetHeight - window.innerHeight * 0.7)
}
