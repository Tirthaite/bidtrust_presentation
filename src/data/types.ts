/**
 * Shared evidence metadata. Every number or claim shown in the presentation
 * is backed by one of these records so it can be re-verified later by editing
 * the data modules only, without touching components.
 */
export type EvidenceCategory =
  | 'supplied_research'
  | 'reported_prototype'
  | 'synthetic_scenario'
  | 'illustrative'
  | 'projected'

export type VerificationStatus =
  /** Figure supplied by the team, not yet reconciled against the original artifact. */
  | 'pending_verification'
  /** Figure reconciled against the original artifact or source document. */
  | 'verified'

export interface EvidenceMeta {
  sourceTitle: string
  /** Leave undefined until the exact URL is verified. Never invent links. */
  sourceUrl?: string
  category: EvidenceCategory
  verification: VerificationStatus
  limitations: string[]
  /** ISO date (YYYY-MM-DD) if known. */
  lastUpdated?: string
}

export interface EvidenceRecord extends EvidenceMeta {
  id: string
  title: string
  /** Headline value as displayed, e.g. "97.5%" */
  display: string
  /** Optional numerator / denominator for ratio metrics. */
  numerator?: number
  denominator?: number
  /** Short explanation of what the value measures. */
  definition: string
  /** Longer narrative shown inside the evidence drawer. */
  detail?: string
  group: string
}

export const CATEGORY_LABEL: Record<EvidenceCategory, string> = {
  supplied_research: 'Supplied research',
  reported_prototype: 'Reported prototype result',
  synthetic_scenario: 'Controlled synthetic scenario',
  illustrative: 'Illustrative demonstration',
  projected: 'Projected business outcome',
}

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  pending_verification: 'Pending reconciliation with original artifact',
  verified: 'Verified against source',
}
