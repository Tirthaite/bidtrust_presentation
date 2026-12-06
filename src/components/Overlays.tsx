import { useEffect, useRef } from 'react'
import { X, ExternalLink } from 'lucide-react'
import { useStore } from '../state/store'
import { allEvidence, evidenceById, evidenceGroups } from '../data'
import { CATEGORY_LABEL, VERIFICATION_LABEL } from '../data/types'
import { alignment, alignmentNote } from '../data/business'
import { CATEGORY_TONE, EvidenceTag } from './ui'

export function EvidenceDrawer() {
  const { drawer, closeDrawer } = useStore()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!drawer.open) return
    const el = drawer.focus ? panel.current?.querySelector(`[data-ev="${drawer.focus}"]`) : null
    if (el) el.scrollIntoView({ block: 'start' })
    else panel.current?.scrollTo({ top: 0 })
    panel.current?.focus()
  }, [drawer])

  return (
    <div className={`drawer-wrap ${drawer.open ? 'open' : ''}`} aria-hidden={!drawer.open}>
      <div className="drawer-scrim" onClick={closeDrawer} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Research and evidence" ref={panel} tabIndex={-1}>
        <div className="drawer-head">
          <div>
            <div className="kicker"><span>Research & evidence</span></div>
            <h3>Where every number comes from</h3>
            <p className="muted">
              Figures were supplied by the team and are pending reconciliation with the original test artifacts and source documents.
              Source links stay hidden until verified. Metrics are reported separately and never combined.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Close evidence drawer"><X size={18} /></button>
        </div>
        <div className="legend">
          {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
            <span key={k}><i className="ev-dot" style={{ background: CATEGORY_TONE[k as keyof typeof CATEGORY_TONE] }} />{v}</span>
          ))}
        </div>
        {evidenceGroups.map((g) => (
          <section key={g} className="ev-group">
            <h4>{g}</h4>
            {allEvidence.filter((e) => e.group === g).map((e) => (
              <article key={e.id} data-ev={e.id} className={`ev-item ${drawer.focus === e.id ? 'focus' : ''}`}>
                <div className="ev-top">
                  <span className="ev-value">{e.display}</span>
                  <span className="ev-cat"><i className="ev-dot" style={{ background: CATEGORY_TONE[e.category] }} />{CATEGORY_LABEL[e.category]}</span>
                </div>
                <h5>{e.title}</h5>
                <p>{e.definition}</p>
                {e.detail && <p className="muted">{e.detail}</p>}
                <dl>
                  {e.denominator !== undefined && <><dt>Sample</dt><dd>{e.numerator}/{e.denominator}</dd></>}
                  <dt>Source</dt>
                  <dd>
                    {e.sourceTitle}
                    {e.sourceUrl ? (
                      <a href={e.sourceUrl} target="_blank" rel="noreferrer"> <ExternalLink size={12} /> link</a>
                    ) : (
                      <span className="muted"> · link pending verification</span>
                    )}
                  </dd>
                  <dt>Status</dt><dd>{VERIFICATION_LABEL[e.verification]}</dd>
                  {e.lastUpdated && <><dt>Updated</dt><dd>{e.lastUpdated}</dd></>}
                </dl>
                <ul className="ev-lims">{e.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
              </article>
            ))}
          </section>
        ))}
        <section className="ev-group" data-ev="alignment">
          <h4>Submission alignment</h4>
          <p className="muted">{alignmentNote}</p>
          <ul className="align-list">{alignment.map((a) => <li key={a}>{a}</li>)}</ul>
        </section>
      </aside>
    </div>
  )
}

export function Inspector() {
  const { inspector, inspect, mode } = useStore()
  useEffect(() => {
    if (!inspector) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && inspect(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inspector, inspect])
  if (!inspector) return null
  const body = mode === 'engineering' && inspector.engineering ? inspector.engineering : inspector.body
  return (
    <aside className="inspector" role="dialog" aria-label={`${inspector.title} details`} style={{ '--it': inspector.tone ?? 'var(--blue)' } as React.CSSProperties}>
      <div className="insp-head">
        <div>
          <div className="kicker"><span>{inspector.kicker}</span></div>
          <h4>{inspector.title}</h4>
        </div>
        <button type="button" className="icon-btn" onClick={() => inspect(null)} aria-label="Close inspector"><X size={16} /></button>
      </div>
      {body && <p>{body}</p>}
      {inspector.list && <ul className="insp-list">{inspector.list.map((l) => <li key={l}>{l}</li>)}</ul>}
      {inspector.rows && (
        <dl className="insp-rows">
          {inspector.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      )}
      {inspector.note && <p className="muted small">{inspector.note}</p>}
      {inspector.evidenceIds && inspector.evidenceIds.length > 0 && (
        <div className="insp-ev">{inspector.evidenceIds.filter(evidenceById).map((id) => <EvidenceTag key={id} id={id} label={evidenceById(id)!.title} />)}</div>
      )}
    </aside>
  )
}
