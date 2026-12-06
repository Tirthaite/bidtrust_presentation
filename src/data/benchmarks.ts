import type { EvidenceRecord } from './types'

const PENDING = 'pending_verification' as const
const REPORT = 'BidTrust AI project reports (supplied by the team)'

/**
 * Prototype benchmarks. All values were supplied from existing project reports
 * and are pending reconciliation with the original test artifacts.
 * Never aggregate these into a single "AI accuracy" figure: each one measures
 * something different on a different sample.
 */
export const benchmarks: EvidenceRecord[] = [
  // ── Catalogue matching ────────────────────────────────────────────────
  {
    id: 'match-exact',
    group: 'Catalogue matching',
    title: 'Exact string matching baseline',
    display: '37.5%',
    numerator: 15,
    denominator: 40,
    definition: 'Share of held-out supplier item names matched to the correct catalogue entry by exact string comparison.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: [
      'Held-out synthetic catalogue matching cases (n = 40).',
      'Synthetic supplier naming variations, not production supplier data.',
    ],
  },
  {
    id: 'match-sie-original',
    group: 'Catalogue matching',
    title: 'Original SIE pipeline',
    display: '70%',
    numerator: 28,
    denominator: 40,
    definition: 'Same 40 held-out cases, matched by the first BGE-M3 retrieval pipeline on Superlinked SIE.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['Held-out synthetic catalogue matching cases (n = 40).'],
  },
  {
    id: 'match-sie-optimized',
    group: 'Catalogue matching',
    title: 'Optimized SIE pipeline',
    display: '97.5%',
    numerator: 39,
    denominator: 40,
    definition: 'Same 40 held-out cases, matched by the optimized pipeline (BGE-M3 retrieval followed by Qwen3 Reranker).',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: [
      'Held-out synthetic catalogue matching cases (n = 40).',
      'One case remained unmatched; the result does not imply production accuracy.',
    ],
  },
  {
    id: 'match-scale',
    group: 'Catalogue matching',
    title: 'Matching accuracy at tested scale',
    display: '95%',
    definition: 'Matching accuracy when the catalogue was scaled to 5,000 products.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: [
      'Synthetic catalogue of 5,000 products.',
      'Sample size of the scaled query set to be confirmed from the original artifact.',
    ],
  },
  {
    id: 'catalogue-size',
    group: 'Catalogue matching',
    title: 'Catalogue products tested',
    display: '5,000',
    definition: 'Number of catalogue products in the scaled retrieval test.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['Synthetic catalogue; not a customer product master.'],
  },

  // ── Tender intelligence ───────────────────────────────────────────────
  {
    id: 'tender-grounded',
    group: 'Tender intelligence',
    title: 'Grounded or correctly abstained',
    display: '13/14',
    numerator: 13,
    denominator: 14,
    definition:
      'Fresh validation questions where the answer was manually judged grounded in the tender, or the system correctly declined to answer.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['Fresh validation set of 14 questions.', 'Manual judgement by the project team.'],
  },
  {
    id: 'tender-page',
    group: 'Tender intelligence',
    title: 'Strict source-page accuracy',
    display: '10/12',
    numerator: 10,
    denominator: 12,
    definition: 'Answerable questions where the cited page exactly matched the expected source page.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['12 answerable questions from the 14-question set.', 'Strict exact-page criterion.'],
  },
  {
    id: 'tender-recall',
    group: 'Tender intelligence',
    title: 'Retrieval recall on answerable cases',
    display: '100%',
    definition: 'Answerable validation questions where the supporting evidence appeared in the retrieved candidate set.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['Answerable cases from the 14-question validation set only.'],
  },
  {
    id: 'tender-auto',
    group: 'Tender intelligence',
    title: 'Automatic answer accuracy',
    display: '10/14',
    numerator: 10,
    denominator: 14,
    definition: 'Validation questions judged correct by the automatic answer check.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['14-question validation set.', 'Automatic checks can under-count correct abstentions.'],
  },
  {
    id: 'tender-context',
    group: 'Tender intelligence',
    title: 'Documented tender context reduction',
    display: '98.12%',
    definition: 'Reduction in tender text passed to the reasoning model after retrieval and reranking, compared with sending the full tender.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['Measured on the documented synthetic tender.', 'Context reduction depends on tender length and question.'],
  },

  // ── Workflow validation ───────────────────────────────────────────────
  {
    id: 'wf-tests',
    group: 'Workflow validation',
    title: 'Passing automated tests',
    display: '171',
    definition: 'Passing tests at the documented Agent Mode milestone.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['Project test suite at one milestone; not an independent certification.'],
  },
  {
    id: 'wf-browser',
    group: 'Workflow validation',
    title: 'Browser workflow checks',
    display: '51/51',
    numerator: 51,
    denominator: 51,
    definition: 'Browser checks passing at a documented workflow milestone.',
    sourceTitle: REPORT,
    category: 'reported_prototype',
    verification: PENDING,
    limitations: ['Project checks at one milestone; not an independent certification.'],
  },
  {
    id: 'wf-tender',
    group: 'Workflow validation',
    title: 'Synthetic tender scenario',
    display: '60 pages',
    definition: 'Length of the controlled synthetic tender used for the end-to-end scenario.',
    sourceTitle: REPORT,
    category: 'synthetic_scenario',
    verification: PENDING,
    limitations: ['Synthetic tender.', 'Certain end-to-end runs used cached inference.'],
  },

  // ── Negotiation ───────────────────────────────────────────────────────
  {
    id: 'neg-saving',
    group: 'Negotiation',
    title: 'Controlled negotiation reduction',
    display: '13.6%',
    definition: 'Reduction from an initial quotation of ₹14,750 to a revised quotation of ₹12,744 (₹2,006 gross).',
    sourceTitle: REPORT,
    category: 'synthetic_scenario',
    verification: PENDING,
    limitations: ['Controlled synthetic negotiation scenario.', 'Not realized customer savings.'],
  },
]

export const benchmarkById = (id: string) => benchmarks.find((b) => b.id === id)
