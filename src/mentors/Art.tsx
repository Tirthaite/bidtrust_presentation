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

export function Art({ w, h, label, children, html, deco, grid = true, gridOrigin, className = '' }: { w: number; h: number; label: string; children: ReactNode; html?: ReactNode; deco?: ReactNode; grid?: boolean; gridOrigin?: [number, number]; className?: string }) {
  return (
    <div className={`m-art-box ${className}`}>
      <div className="m-art" style={{ '--W': w, '--H': h } as CSSProperties}>
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="m-svg">
          <IsoDefs />
          {grid && <GroundGrid x={-200} y={-200} w={w + 400} h={h + 400} origin={gridOrigin ?? [w / 2, h / 2]} opacity={0.22} />}
          {deco && <DecoLayer w={w} h={h}>{deco}</DecoLayer>}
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
