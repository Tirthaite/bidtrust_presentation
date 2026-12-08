/**
 * Scene wrapper: one SVG with shared defs, the ground grid, and off-screen
 * pausing of ambient SMIL animations. The wrapping element is the camera
 * target used by Judge Mode (see presentation/camera.ts).
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { IsoDefs, GroundGrid } from './primitives'

export function IsoScene({ w, h, label, children, grid = true, gridOrigin, className = '', camera }: { w: number; h: number; label: string; children: ReactNode; grid?: boolean; gridOrigin?: [number, number]; className?: string; camera?: string }) {
  const ref = useRef<SVGSVGElement>(null)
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
      <svg ref={ref} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="iso-svg">
        <IsoDefs />
        {grid && <GroundGrid w={w} h={h} origin={gridOrigin ?? [w / 2, h / 2]} />}
        {children}
      </svg>
    </div>
  )
}
