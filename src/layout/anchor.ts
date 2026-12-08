/**
 * Position a tooltip next to a rendered element, in the coordinates of its
 * scene container. Measuring the DOM keeps tooltips correct however the SVG
 * is scaled or fitted.
 */
export interface TipAnchor { x: number; y: number }

export function anchorOf(el: Element | null): TipAnchor | null {
  const scene = el?.closest('.scene')
  if (!el || !scene) return null
  const t = el.getBoundingClientRect()
  const s = scene.getBoundingClientRect()
  const half = 135 // half of the tooltip's max width
  const x = Math.min(Math.max(t.left + t.width / 2 - s.left, half), Math.max(half, s.width - half))
  return { x, y: Math.min(t.bottom - s.top + 6, s.height - 70) }
}
