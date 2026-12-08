import { useRef, useState, type ReactNode } from 'react'
import { Info } from 'lucide-react'
import { useStore } from '../state/store'
import { useRevealOnOpen } from '../layout/reveal'
import { evidenceById } from '../data'
import { CATEGORY_LABEL, type EvidenceCategory } from '../data/types'

export const CATEGORY_TONE: Record<EvidenceCategory, string> = {
  supplied_research: 'var(--slate)',
  reported_prototype: 'var(--blue)',
  synthetic_scenario: 'var(--violet)',
  illustrative: 'var(--amber-ink)',
  projected: 'var(--coral)',
}

/** Compact evidence label. Opens the evidence drawer at the given record. */
export function EvidenceTag({ id, label, inverse }: { id: string; label?: string; inverse?: boolean }) {
  const { openDrawer } = useStore()
  const rec = evidenceById(id)
  if (!rec) return null
  const n = rec.denominator ? ` · n=${rec.denominator}` : ''
  return (
    <button type="button" className={`ev-tag ${inverse ? 'inverse' : ''}`} onClick={() => openDrawer(id)} title="Open evidence details">
      <span className="ev-dot" style={{ background: CATEGORY_TONE[rec.category] }} />
      {label ?? CATEGORY_LABEL[rec.category]}
      {n}
      <Info size={12} aria-hidden />
    </button>
  )
}

/** Text that switches between business and engineering explanations. */
export function ModeText({ business, engineering, as: Tag = 'p', className }: { business: ReactNode; engineering: ReactNode; as?: 'p' | 'span' | 'div'; className?: string }) {
  const { mode } = useStore()
  return <Tag className={className}>{mode === 'business' ? business : engineering}</Tag>
}

export function ChapterHead({ n, kicker, title, children }: { n: string; kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="ch-head">
      <div className="kicker">
        <span className="kicker-n">{n}</span>
        <span>{kicker}</span>
      </div>
      <h2 className="headline">{title}</h2>
      {children}
    </header>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Expandable details block. */
export function Expand({ summary, children }: { summary: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  useRevealOnOpen(open, body)
  return (
    <div className={`expand ${open ? 'open' : ''}`}>
      <button type="button" className="expand-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="expand-plus" aria-hidden>{open ? '–' : '+'}</span>
        {summary}
      </button>
      {open && <div className="expand-body" ref={body}>{children}</div>}
    </div>
  )
}

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')
export const signedInr = (n: number) => (n < 0 ? '−' : '') + inr(Math.abs(n))
