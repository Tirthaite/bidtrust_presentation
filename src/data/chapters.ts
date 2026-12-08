export interface ChapterInfo {
  id: string
  slug: string
  number: string
  title: string
  short: string
  /** Width of the chapter panel on desktop, in viewport widths. */
  width: number
  /** Background tone used for the inter-chapter colour transition. */
  bg: string
  /** HUD status text for the persistent Superlinked engine motif. */
  engineState: string
  notes: string[]
}

export const chapters: ChapterInfo[] = [
  {
    id: 'ch1', slug: 'intro', number: '01', title: 'Enter the BidTrust Intelligence System', short: 'Introduction',
    width: 1, bg: '#FAF9F6', engineState: 'Ingesting inputs',
    notes: ['Fragmented inputs: PDF, Excel, WhatsApp, scans, voice, tenders.', 'Superlinked SIE is the shared intelligence engine.', 'Outcome: an evidence-backed recommendation, with a human approving.'],
  },
  {
    id: 'ch2', slug: 'problem', number: '02', title: 'The Hidden Cost of Procurement', short: 'Problem',
    width: 1.35, bg: '#F2E6DC', engineState: 'Not yet involved',
    notes: ['Six departmental responsibilities, often run as handoffs. Evaluation cycles can exceed 30 days; documented cases took several months.', 'Waiting between steps outweighs the work itself (illustrative).', 'CAG MP Power Transmission, CAG ONGC, Deloitte 57% silos.'],
  },
  {
    id: 'ch3', slug: 'agents', number: '03', title: 'The Multi-Agent Procurement Solution', short: 'Multi-agent',
    width: 1.5, bg: '#F1F4FD', engineState: 'Shared intelligence layer',
    notes: ['Four agents run independent evaluations concurrently.', 'Supervisor enforces dependencies and policy.', 'Multiple months → approximately 1 week: BidTrust\'s projected enterprise target, not measured.'],
  },
  {
    id: 'ch4', slug: 'multimodal', number: '04', title: 'Superlinked SIE: Multimodal Intelligence', short: 'Multimodal',
    width: 1.7, bg: '#FAF9F6', engineState: 'OCR · ASR · extraction · matching',
    notes: ['LightOnOCR, Whisper, Qwen, BGE-M3, Qwen3 Reranker on SIE.', 'Excel parsing is local Python, not Superlinked.', 'Matching: 15/40, 28/40, 39/40 on held-out synthetic cases.'],
  },
  {
    id: 'ch5', slug: 'retrieval', number: '05', title: 'Superlinked SIE: Retrieval, Reasoning and Trust', short: 'Retrieval',
    width: 1.7, bg: '#F4F2FC', engineState: 'Retrieve · rerank · reason · guard',
    notes: ['Eight layers from tender ingestion to recommendation.', 'Policy engine is deterministic BidTrust code.', 'Groq primary, Qwen on SIE fallback. Metrics are separate, never combined.'],
  },
  {
    id: 'ch6', slug: 'demo', number: '06', title: 'Experience a Procurement Decision', short: 'Demonstration',
    width: 2.1, bg: '#FAF9F6', engineState: 'Evaluating scenario',
    notes: ['60-page synthetic tender, three suppliers.', 'Cheapest supplier held for a mandatory rule.', 'Agent asks instead of guessing. Human approves. No real commitment.'],
  },
  {
    id: 'ch7', slug: 'impact', number: '07', title: 'Business Impact and Commercial Potential', short: 'Impact',
    width: 2.2, bg: '#FAF9F6', engineState: 'Ecosystem assembled',
    notes: ['Prototype evidence with categories.', 'Calculator: illustrative projections only.', 'Proposed revenue model. Submission links when available.'],
  },
]
