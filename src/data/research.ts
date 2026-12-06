import type { EvidenceRecord } from './types'

/**
 * Procurement research used in Chapter 02.
 * Source URLs are intentionally unset until verified against the original documents.
 */
export const research: EvidenceRecord[] = [
  {
    id: 'cag-mppt',
    group: 'Procurement research',
    title: 'MP Power Transmission: 12-month bid evaluation',
    display: '12 months',
    definition: 'Duration of bid evaluation in a documented exceptional case covering two proposals.',
    detail:
      'The audit documents an exceptional case in which the evaluation of two proposals took about 12 months. The delay in evaluation affected the validity of the supplier quotations. It is an extreme case and is not presented as typical of procurement cycle times.',
    sourceTitle: 'CAG Report No. 3 of 2018, Section 2.1.10',
    category: 'supplied_research',
    verification: 'pending_verification',
    limitations: [
      'Exceptional documented case, not an industry average.',
      'Exact wording and figures to be reconciled against the published CAG report.',
      'Source URL not yet verified, so no link is shown.',
    ],
  },
  {
    id: 'cag-ongc',
    group: 'Procurement research',
    title: 'ONGC: avoidable expenditure linked to delayed procurement',
    display: '₹21.56 crore',
    definition: 'Avoidable expenditure associated with delayed procurement.',
    detail:
      'The audit associates ₹21.56 crore of avoidable expenditure with delayed procurement. The finding covers broader procurement delays and is not limited to supplier evaluation. It shows that procurement delay carries a direct financial cost.',
    sourceTitle: 'CAG Report No. 14 of 2021, Section 2.6',
    category: 'supplied_research',
    verification: 'pending_verification',
    limitations: [
      'Covers broader procurement delays, not exclusively supplier evaluation.',
      'Figure to be reconciled against the published CAG report.',
      'Source URL not yet verified, so no link is shown.',
    ],
  },
  {
    id: 'deloitte-silos',
    group: 'Procurement research',
    title: 'Siloed working practices',
    display: '57%',
    definition:
      'Share of surveyed procurement leaders reported to identify siloed working practices as a barrier to value delivery.',
    detail:
      'The survey reportedly found that 57% of procurement leaders see siloed working practices as a barrier to delivering value. Departmental handoffs are one of the ways those silos show up in supplier selection.',
    sourceTitle: 'Deloitte 2025 Global CPO Survey',
    category: 'supplied_research',
    verification: 'pending_verification',
    limitations: [
      'Survey of procurement leaders; reflects perception, not measured cycle time.',
      'Exact figure and wording to be confirmed against the published survey.',
      'Source URL not yet verified, so no link is shown.',
    ],
  },
]
