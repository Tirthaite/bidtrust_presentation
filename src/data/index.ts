import { benchmarks } from './benchmarks'
import { research } from './research'
import { scenario, inputs } from './demo'
import { calculatorMeta, cycleTarget } from './business'
import type { EvidenceRecord } from './types'

/** Records for claims that are not single benchmark numbers. */
const extra: EvidenceRecord[] = [
  {
    id: 'cycle-target',
    group: 'Scenario & projections',
    title: 'Evaluation cycle target',
    display: cycleTarget.label,
    definition: "BidTrust's projected enterprise target for post-quotation evaluation: from multiple months to approximately 1 week.",
    ...cycleTarget.meta,
  },
  {
    id: 'scenario',
    group: 'Scenario & projections',
    title: 'Narmada / Konkan / Deccan procurement scenario',
    display: '3 suppliers',
    definition: 'Controlled synthetic scenario used in Chapter 06: 60-page tender, three suppliers, one negotiation, one clarification, one policy hold.',
    ...scenario.meta,
  },
  {
    id: 'calculator',
    group: 'Scenario & projections',
    title: 'Business impact calculator',
    display: 'Editable',
    definition: 'Client-side projection from editable assumptions.',
    ...calculatorMeta,
  },
  {
    id: 'illustrative-inputs',
    group: 'Scenario & projections',
    title: 'Input previews and extracted fields',
    display: '6 fixtures',
    definition: 'PDF, Excel, WhatsApp, voice and scanned examples shown in Chapters 01 and 04.',
    ...inputs[0].meta,
  },
  {
    id: 'illustrative-timeline',
    group: 'Scenario & projections',
    title: 'Departmental work vs waiting timeline',
    display: '8 + 27 days',
    definition: 'Illustrative breakdown of a sequential evaluation cycle of more than 30 days into work and waiting, used in Chapter 02. Documented cases have taken several months.',
    sourceTitle: 'Presentation illustration',
    category: 'illustrative',
    verification: 'pending_verification',
    limitations: ['Illustrative, not measured industry data.', 'Real processes vary and are not always strictly sequential.'],
  },
  {
    id: 'sim',
    group: 'Scenario & projections',
    title: 'Parallel execution simulator',
    display: '40 › 10 units',
    definition: 'Conceptual task graph comparing sequential handoffs with dependency-aware concurrent execution.',
    sourceTitle: 'Presentation illustration',
    category: 'illustrative',
    verification: 'pending_verification',
    limitations: ['Conceptual illustration with illustrative time units.', 'Not derived from project execution traces.'],
  },
]

export const allEvidence: EvidenceRecord[] = [...research, ...benchmarks, ...extra]
export const evidenceById = (id: string) => allEvidence.find((e) => e.id === id)
export const evidenceGroups = Array.from(new Set(allEvidence.map((e) => e.group)))
