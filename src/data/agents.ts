export interface AgentInfo {
  id: 'validation' | 'rfi' | 'technical' | 'financial'
  name: string
  short: string
  responsibilities: string[]
  /** Agents whose output this agent depends on (conceptual). */
  dependsOn: AgentInfo['id'][]
}

export const agents: AgentInfo[] = [
  {
    id: 'validation',
    name: 'Supplier Validation Agent',
    short: 'Validation',
    responsibilities: [
      'Verify supplier identity',
      'Check supplier documentation',
      'Assess mandatory qualifications',
      'Identify missing or inconsistent information',
    ],
    dependsOn: [],
  },
  {
    id: 'rfi',
    name: 'RFI Agent',
    short: 'RFI',
    responsibilities: [
      'Evaluate eligibility',
      'Identify missing requirements',
      'Generate requests for clarification',
      'Track outstanding supplier information',
    ],
    dependsOn: [],
  },
  {
    id: 'technical',
    name: 'Technical Evaluation Agent',
    short: 'Technical',
    responsibilities: [
      'Compare tender requirements with supplier specifications',
      'Retrieve catalogue and tender evidence',
      'Identify technical incompatibilities',
      'Evaluate mandatory requirements',
    ],
    dependsOn: [],
  },
  {
    id: 'financial',
    name: 'Financial Evaluation Agent',
    short: 'Financial',
    responsibilities: [
      'Compare supplier pricing',
      'Validate quantities and commercial terms',
      'Evaluate discounts, GST and budget fit',
      'Calculate comparable financial outcomes',
    ],
    dependsOn: [],
  },
]

export const supervisor = {
  name: 'Procurement Supervisor',
  duties: [
    'Task allocation',
    'Dependency management',
    'Result aggregation',
    'Exception handling',
    'Procurement policy enforcement',
    'Supplier ranking',
    'Negotiation feedback',
    'Final recommendation preparation',
  ],
}

/** Chapter 02: departmental stations in a traditional sequential process. */
export interface Station {
  id: string
  name: string
  role: string
  /** Illustrative days of work vs waiting. Not measured data. */
  workDays: number
  waitDays: number
}

export const stations: Station[] = [
  { id: 'sv', name: 'Supplier validation', role: 'Confirms the supplier exists, is registered and has submitted the required documents.', workDays: 1, waitDays: 4 },
  { id: 'rfi', name: 'Eligibility & RFI', role: 'Checks eligibility criteria and requests missing information from suppliers.', workDays: 1, waitDays: 6 },
  { id: 'tech', name: 'Technical evaluation', role: 'Compares supplier specifications with tender requirements.', workDays: 2, waitDays: 5 },
  { id: 'fin', name: 'Financial evaluation', role: 'Compares prices, quantities, taxes and commercial terms.', workDays: 1, waitDays: 4 },
  { id: 'neg', name: 'Negotiation', role: 'Negotiates price and terms with shortlisted suppliers.', workDays: 2, waitDays: 4 },
  { id: 'auth', name: 'Management authorization', role: 'Reviews the recommendation and authorizes the purchase.', workDays: 1, waitDays: 4 },
]

/**
 * Chapter 03 simulator: conceptual task graph. Durations are illustrative units,
 * not execution logs. Dependencies are enforced in both modes.
 */
export interface SimTask {
  id: string
  label: string
  lane: AgentInfo['id'] | 'supervisor'
  duration: number
  deps: string[]
}

export const simTasks: SimTask[] = [
  { id: 'intake', label: 'Intake & extraction', lane: 'supervisor', duration: 2, deps: [] },
  { id: 'validate', label: 'Supplier validation', lane: 'validation', duration: 3, deps: ['intake'] },
  { id: 'rfi', label: 'Eligibility & RFI', lane: 'rfi', duration: 4, deps: ['intake'] },
  { id: 'tech', label: 'Technical evaluation', lane: 'technical', duration: 5, deps: ['intake'] },
  { id: 'fin', label: 'Financial evaluation', lane: 'financial', duration: 3, deps: ['intake'] },
  { id: 'negotiate', label: 'Negotiation', lane: 'financial', duration: 3, deps: ['fin', 'validate'] },
  { id: 'recommend', label: 'Recommendation', lane: 'supervisor', duration: 2, deps: ['tech', 'rfi', 'negotiate'] },
]
/** Illustrative handoff delay added between sequential departmental steps. */
export const SIM_HANDOFF = 3
