/**
 * Plain <svg> that grows its viewBox to include everything drawn in it.
 * Inline SVG clips at its viewBox by default, so shadows and stray labels
 * beyond the declared frame would be cut off. Measured once, on mount, before
 * any animation has moved the content.
 */
import { useLayoutEffect, useRef, type ReactNode, type SVGProps } from 'react'

const PAD = 6

export function FitSvg({ viewBox, children, ...rest }: Omit<SVGProps<SVGSVGElement>, 'viewBox'> & { viewBox: string; children?: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    const svg = ref.current
    if (!svg) return
    const [x, y, w, h] = viewBox.split(/\s+/).map(Number)
    let b: DOMRect | null = null
    try { b = svg.getBBox() } catch { b = null }
    if (!b || !b.width) return
    const x0 = Math.min(x, Math.floor(b.x - PAD))
    const y0 = Math.min(y, Math.floor(b.y - PAD))
    const x1 = Math.max(x + w, Math.ceil(b.x + b.width + PAD))
    const y1 = Math.max(y + h, Math.ceil(b.y + b.height + PAD))
    svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`)
  }, [viewBox])
  return <svg ref={ref} viewBox={viewBox} {...rest}>{children}</svg>
}
