/**
 * Illustration frame for the mentor slides.
 *
 * The SVG has a fixed viewBox and the wrapper keeps the same aspect ratio
 * (container query units), so HTML labels positioned in viewBox units stay
 * attached to the objects they describe at every viewport size.
 */
import type { CSSProperties, ReactNode } from 'react'
import { IsoDefs, GroundGrid } from '../components/isometric'
import { DecoLayer } from './art/deco'

/**
 * `crop` = [top, bottom] in viewBox units: shows only that band of the drawing, so empty margins
 * don't push the scene away from the headline. `top` anchors the frame to the top of its box.
 * `grow` caps how much the crop may enlarge the drawing relative to the uncropped scale.
 */
export function Art({ w, h, label, children, html, deco, grid = true, gridOrigin, className = '', crop, top = false, grow = 1.12 }: { w: number; h: number; label: string; children: ReactNode; html?: ReactNode; deco?: ReactNode; grid?: boolean; gridOrigin?: [number, number]; className?: string; crop?: [number, number]; top?: boolean; grow?: number }) {
  const [y0, y1] = crop ?? [0, h]
  const vh = y1 - y0
  return (
    <div className={`m-art-box ${top ? 'is-top' : ''} ${className}`}>
      <div className="m-art" style={{ '--W': w, '--H': vh, '--H0': h, '--Y0': y0, '--grow': grow } as CSSProperties}>
        <svg viewBox={`0 ${y0} ${w} ${vh}`} role="img" aria-label={label} className="m-svg">
          <IsoDefs />
          {grid && <GroundGrid x={-200} y={-200} w={w + 400} h={h + 400} origin={gridOrigin ?? [w / 2, h / 2]} opacity={0.22} />}
          {deco && <DecoLayer w={w} y={y0} h={vh}>{deco}</DecoLayer>}
          <g className="scene-root">{children}</g>
        </svg>
        {html && <div className="m-labels">{html}</div>}
      </div>
    </div>
  )
}

export type TagTone = 'paper' | 'coralsolid' | 'coral' | 'blue' | 'violet' | 'mint' | 'amber' | 'red' | 'ink' | 'plain'

/** HTML label anchored at a viewBox point. */
export function Tag({ x, y, tone = 'paper', dot, size = 1, align = 'center', className = '', children, sub }: { x: number; y: number; tone?: TagTone; dot?: boolean; size?: number; align?: 'center' | 'left' | 'right'; className?: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <span className={`m-tag m-tag-${tone} m-al-${align} ${sub ? 'has-sub' : ''} ${className}`} style={{ '--x': x, '--y': y, '--s': size } as CSSProperties}>
      <span className="m-tag-in">
        <span className="m-tag-t">{dot && <i className="m-dot" aria-hidden />}{children}</span>
        {sub && <small>{sub}</small>}
      </span>
    </span>
  )
}
