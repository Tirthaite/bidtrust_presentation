import type { EvidenceMeta } from './types'

/* ── Chapter 07 calculator ─────────────────────────────────────────────── */

export interface CalculatorInputs {
  traditionalDays: number
  assistedDays: number
  traditionalHours: number
  assistedHours: number
  hourlyCostInr: number
  aiCostPerTenderInr: number
  monthlyTenders: number
}

export const calculatorDefaults: CalculatorInputs = {
  traditionalDays: 35,
  assistedDays: 7,
  traditionalHours: 40,
  assistedHours: 12,
  hourlyCostInr: 750,
  aiCostPerTenderInr: 1000,
  monthlyTenders: 20,
}

export const calculatorFields: { key: keyof CalculatorInputs; label: string; unit: string; step: number; max: number }[] = [
  { key: 'traditionalDays', label: 'Traditional procurement cycle', unit: 'days', step: 1, max: 365 },
  { key: 'assistedDays', label: 'AI-assisted target cycle', unit: 'days', step: 1, max: 365 },
  { key: 'traditionalHours', label: 'Traditional staff hours per tender', unit: 'h', step: 1, max: 2000 },
  { key: 'assistedHours', label: 'AI-assisted staff hours per tender', unit: 'h', step: 1, max: 2000 },
  { key: 'hourlyCostInr', label: 'Loaded staff cost per hour', unit: '₹', step: 50, max: 100000 },
  { key: 'aiCostPerTenderInr', label: 'AI processing cost per tender', unit: '₹', step: 100, max: 1000000 },
  { key: 'monthlyTenders', label: 'Monthly tender volume', unit: 'tenders', step: 1, max: 10000 },
]

export interface CalculatorResult {
  traditionalCost: number
  assistedCost: number
  savingPerTender: number
  monthlySaving: number
  annualSaving: number
}

/** Clamp to a finite, non-negative number. */
export const sanitize = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0)

export function calculate(raw: CalculatorInputs): CalculatorResult {
  const i = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, sanitize(v)])) as unknown as CalculatorInputs
  const traditionalCost = i.traditionalHours * i.hourlyCostInr
  const assistedCost = i.assistedHours * i.hourlyCostInr + i.aiCostPerTenderInr
  const savingPerTender = traditionalCost - assistedCost
  const monthlySaving = savingPerTender * i.monthlyTenders
  return { traditionalCost, assistedCost, savingPerTender, monthlySaving, annualSaving: monthlySaving * 12 }
}

export const calculatorMeta: EvidenceMeta = {
  sourceTitle: 'Illustrative assumptions defined for the presentation',
  category: 'projected',
  verification: 'pending_verification',
  limitations: ['Illustrative scenario projection.', 'Not verified customer ROI.', 'Every assumption is editable, including both cycle lengths. The calculator does not derive a percentage cycle-time reduction or speed-up.'],
}

/**
 * Primary business proposition: BidTrust's projected enterprise target for post-quotation
 * evaluation. A projection, not a measured production outcome. No percentage reduction or speed
 * multiplier is derived from it, because the "before" figure is a range, not a measured baseline.
 */
export const cycleTarget = {
  from: 'Multiple months',
  to: 'Approximately 1 week',
  label: 'Multiple months → Approximately 1 week',
  qualifier: "BidTrust's projected enterprise target, not a measured production outcome.",
  meta: {
    sourceTitle: 'BidTrust AI business hypothesis',
    category: 'projected',
    verification: 'pending_verification',
    limitations: [
      "BidTrust's projected enterprise post-quotation evaluation target, not a measured production outcome.",
      'The starting point is described as multiple months because enterprise evaluation cycles vary; no single baseline is assumed, so no percentage reduction or speed-up is claimed.',
      'Depends on supplier document availability, supplier response times, mandatory evaluation dependencies, exception handling and human approval.',
      'Legally required sequencing and bidding periods are not bypassed.',
    ],
  } as EvidenceMeta,
}

export const impacts = [
  'Reduce repetitive administrative work',
  'Accelerate supplier evaluation',
  'Reduce departmental waiting',
  'Improve technical and commercial evaluation consistency',
  'Improve evidence traceability',
  'Support purchasing cost reductions',
  'Preserve human-controlled financial authorization',
]

export const customers = [
  { id: 'mfg', label: 'Manufacturing companies' },
  { id: 'infra', label: 'Construction & infrastructure' },
  { id: 'auto', label: 'Automotive supply chains' },
  { id: 'elec', label: 'Electrical equipment procurement' },
  { id: 'sme', label: 'Industrial SMEs' },
  { id: 'ent', label: 'Enterprise procurement departments' },
] as const

export const revenue = [
  { title: 'B2B SaaS subscriptions', body: 'Recurring subscription for procurement teams using the agent workflow.' },
  { title: 'Usage-based processing', body: 'Metered document, audio and inference processing for high-volume periods.' },
  { title: 'Enterprise licensing & ERP integration', body: 'Licensing and integration work for organizations with existing ERP systems.' },
]
export const revenueNote = 'Proposed model. No established revenue, customers or validated pricing are claimed.'

/* ── Organizer submission alignment ───────────────────────────────────── */
export const alignment = [
  'Multiple-months-to-one-week target supported with measured results and real cases',
  'Quotations in different formats: PDF, Excel, WhatsApp',
  'Multilingual inputs',
  'Messy supplier or item names matched with confidence information',
  'Agent asks instead of guessing',
  'Human approval before committing money',
  'Supplier held because of a procurement rule',
  'Structured JSON output',
  'README statements: Workflow, Input, Action, Proof',
  'Deployed application and public repository with MIT or Apache 2.0 licence',
]
export const alignmentNote = 'Alignment targets. Not yet confirmed against the original implementation artifacts.'
