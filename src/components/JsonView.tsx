import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

type Json = string | number | boolean | null | Json[] | { [k: string]: Json }

interface Props {
  data: unknown
  /** Highlight object nodes whose `supplier` field equals this value. */
  highlightSupplier?: string | null
  onSupplierClick?: (name: string) => void
  actions?: boolean
}

/** Collapsible, syntax-highlighted JSON viewer. */
export function JsonView({ data, highlightSupplier, onSupplierClick, actions = false }: Props) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const toggle = (path: string) =>
    setCollapsed((s) => {
      const n = new Set(s)
      if (n.has(path)) n.delete(path)
      else n.add(path)
      return n
    })

  const render = (v: Json, path: string, indent: number, key?: string, last = true): React.ReactNode => {
    const pad = { paddingLeft: `${indent * 1.1}em` }
    const keyEl = key !== undefined ? <><span className="j-key">"{key}"</span><span className="j-punc">: </span></> : null
    const comma = last ? '' : ','
    if (v !== null && typeof v === 'object') {
      const isArr = Array.isArray(v)
      const entries: [string, Json][] = isArr ? (v as Json[]).map((x, i) => [String(i), x]) : Object.entries(v)
      const open = isArr ? '[' : '{'
      const close = isArr ? ']' : '}'
      const isCollapsed = collapsed.has(path)
      const sup = !isArr && typeof (v as Record<string, Json>).supplier === 'string' ? ((v as Record<string, Json>).supplier as string) : null
      const hl = sup && sup === highlightSupplier
      return (
        <div key={path} className={hl ? 'j-hl' : undefined}>
          <div className="j-line" style={pad}>
            <button type="button" className="j-toggle" aria-label={isCollapsed ? 'Expand' : 'Collapse'} aria-expanded={!isCollapsed} onClick={() => toggle(path)}>
              {isCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
            </button>
            {keyEl}
            <span className="j-punc">{open}</span>
            {isCollapsed && <span className="j-punc"> … {close}{comma}</span>}
            {sup && onSupplierClick && (
              <button type="button" className="j-inspect" onClick={() => onSupplierClick(sup)}>inspect</button>
            )}
          </div>
          {!isCollapsed && (
            <>
              {entries.map(([k, x], i) => render(x, `${path}.${k}`, indent + 1, isArr ? undefined : k, i === entries.length - 1))}
              <div className="j-line" style={pad}><span className="j-punc">{close}{comma}</span></div>
            </>
          )}
        </div>
      )
    }
    const cls = typeof v === 'string' ? 'j-str' : typeof v === 'number' ? 'j-num' : 'j-bool'
    const txt = typeof v === 'string' ? `"${v}"` : String(v)
    return (
      <div key={path} className="j-line" style={pad}>
        <span className="j-toggle-sp" />
        {keyEl}
        <span className={cls}>{txt}</span>
        <span className="j-punc">{comma}</span>
      </div>
    )
  }

  return (
    <div className="json" role="tree" aria-label="JSON output">
      {render(data as Json, '$', 0)}
      {actions && <div className="j-actions">
        <button type="button" onClick={() => setCollapsed(new Set())}>Expand all</button>
        <button type="button" onClick={() => setCollapsed(new Set(['$.suppliers']))}>Collapse suppliers</button>
      </div>}
    </div>
  )
}
