/**
 * Scene wrapper: one SVG with shared defs, the ground grid, and off-screen
 * pausing of ambient SMIL animations. The wrapping element is the camera
 * target used by Judge Mode (see presentation/camera.ts).
 *
 * The viewBox fits the drawn content. `w` and `h` are the nominal canvas; if
 * any object, label or shadow reaches outside it, the viewBox grows to include
 * it (with a small margin), so illustrations are never clipped by their own
 * frame or spill over neighbouring content.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { IsoDefs, GroundGrid } from './primitives'

const PAD = 16
interface Box { x: number; y: number; w: number; h: number }

export function IsoScene({ w, h, label, children, grid = true, gridOrigin, className = '', camera }: { w: number; h: number; label: string; children: ReactNode; grid?: boolean; gridOrigin?: [number, number]; className?: string; camera?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const content = useRef<SVGGElement>(null)
  const [vb, setVb] = useState<Box>({ x: 0, y: 0, w, h })

  useLayoutEffect(() => {
    const g = content.current
    if (!g) return
    const measure = () => {
      // Ambient tokens sit at the origin until animated; they don't count as content.
      const skip = [...g.querySelectorAll<SVGElement>('.packet, .chip')]
      const prev = skip.map((s) => s.style.display)
      skip.forEach((s) => { s.style.display = 'none' })
      let b: DOMRect | null = null
      try { b = g.getBBox() } catch { b = null }
      skip.forEach((s, i) => { s.style.display = prev[i] })
      if (!b || !b.width) return
      const x0 = Math.min(0, Math.floor(b.x - PAD))
      const y0 = Math.min(0, Math.floor(b.y - PAD))
      const x1 = Math.max(w, Math.ceil(b.x + b.width + PAD))
      const y1 = Math.max(h, Math.ceil(b.y + b.height + PAD))
      setVb((cur) => (cur.x === x0 && cur.y === y0 && cur.w === x1 - x0 && cur.h === y1 - y0 ? cur : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }))
    }
    measure() // once, on mount: before any timeline has offset the content
  }, [w, h])

  useEffect(() => {
    const svg = ref.current
    if (!svg || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) svg.unpauseAnimations?.()
      else svg.pauseAnimations?.()
      svg.classList.toggle('is-offscreen', !e.isIntersecting)
    }, { rootMargin: '100px' })
    io.observe(svg)
    return () => io.disconnect()
  }, [])

  return (
    <div className={`iso-camera ${className}`} data-camera={camera}>
      <svg ref={ref} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img" aria-label={label} className="iso-svg">
        <IsoDefs />
        {grid && <GroundGrid x={vb.x} y={vb.y} w={vb.w} h={vb.h} origin={gridOrigin ?? [w / 2, h / 2]} />}
        <g ref={content} className="scene-root">{children}</g>
      </svg>
    </div>
  )
}
