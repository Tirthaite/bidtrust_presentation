/**
 * Judge Mode narration script and timeline.
 *
 * Every figure spoken here comes from src/data (benchmarks, research, scenario).
 * Audio is generated at build time by scripts/narration/generate.mjs and stored
 * in public/narration/. Playback position is the presentation clock: each cue
 * is anchored to a sentence, and sentence times are derived from the real audio
 * duration of its segment (see presentation/timeline.ts).
 */

export interface Cue {
  /** Sentence index within the segment that triggers this cue. */
  s: number
  /** data-focus id to spotlight and frame with the camera; null clears focus. */
  focus?: string | null
  /** data-cue id the virtual cursor moves to; null hides the cursor. */
  cursor?: string | null
  /** Click the cursor target through its existing handler when the cue fires. */
  click?: boolean
  /** Close the component inspector. */
  close?: boolean
}

export interface Segment {
  id: string
  /** Chapter index (0-based). */
  chapter: number
  /** Screen class (Screen className) whose scroll range this segment drives. */
  screen: string
  /** Scroll progress through the screen at segment start and end (0–1). */
  scroll: [number, number]
  sentences: string[]
  cues: Cue[]
}

export const narration: Segment[] = [
  {
    id: '01-intro', chapter: 0, screen: 'hero', scroll: [0, 1],
    sentences: [
      'Welcome to BidTrust AI, a procurement intelligence system powered by Superlinked.',
      'Suppliers send quotations as PDFs, spreadsheets, scans, WhatsApp messages and voice notes.',
      'Someone has to turn all of that into one trustworthy decision.',
      'BidTrust sends every input through the Superlinked inference engine, which reads, transcribes and structures it.',
      'Four specialised agents then evaluate the suppliers from the same shared facts.',
      'The result is an evidence-backed recommendation, and a person still makes the final call.',
    ],
    cues: [
      { s: 0, focus: null, cursor: null },
      { s: 1, focus: 'ch1-inputs', cursor: 'ch1-input-scan' },
      { s: 2, cursor: 'ch1-input-voice' },
      { s: 3, focus: 'ch1-engine', cursor: null },
      { s: 4, focus: 'ch1-agents' },
      { s: 5, focus: 'ch1-approval' },
    ],
  },
  {
    id: '02-problem', chapter: 1, screen: 'ch2a', scroll: [0, 1],
    sentences: [
      'Here is the problem we set out to solve.',
      'Choosing a supplier crosses several departments: validation, eligibility, technical and financial evaluation, negotiation and management approval.',
      'Each step is reasonable on its own.',
      'Run as handoffs, the quotation waits in a queue at every desk, and the same details are checked again.',
      'In this illustrative timeline the cycle runs past thirty days, and waiting takes far longer than the work itself.',
      'Public evidence shows the cost. In one exceptional case documented by India’s auditor, evaluating two proposals took about twelve months.',
      'Another audit linked twenty-one point five six crore rupees of avoidable expenditure to delayed procurement.',
      'And fifty-seven percent of surveyed procurement leaders reportedly see siloed working as a barrier to value.',
    ],
    cues: [
      { s: 0, focus: null, cursor: null },
      { s: 1, focus: 'ch2-lane' },
      { s: 3, focus: 'ch2-station-2', cursor: 'ch2-station-2' },
      { s: 4, focus: null, cursor: null },
      { s: 5, cursor: 'ch2-pin-cag-mppt' },
      { s: 6, cursor: 'ch2-pin-cag-ongc' },
      { s: 7, cursor: 'ch2-pin-deloitte-silos' },
    ],
  },
  {
    id: '03-agents', chapter: 2, screen: 'ch3a', scroll: [0, 1],
    sentences: [
      'BidTrust replaces the handoff line with coordinated agents.',
      'The departmental desks become four agents: supplier validation, RFI, technical evaluation and financial evaluation.',
      'Superlinked is their shared intelligence layer, so every agent works from the same structured quotations and the same retrieved tender evidence.',
      'A procurement supervisor runs independent evaluations at the same time, and still waits wherever a dependency is mandatory.',
      'Negotiation results flow back into evaluation, and the combined recommendation stops at a human approval gate.',
    ],
    cues: [
      { s: 0, focus: null, cursor: null },
      { s: 1, focus: 'ch3-agents' },
      { s: 2, focus: 'ch3-sie', cursor: 'ch3-sie', click: true },
      { s: 3, focus: 'ch3-supervisor', cursor: 'ch3-supervisor', close: true },
      { s: 4, focus: 'ch3-gate', cursor: null },
    ],
  },
  {
    id: '03-target', chapter: 2, screen: 'ch3b', scroll: [0, 1],
    sentences: [
      'Our business proposition is to shorten post-quotation evaluation from multiple months to approximately one week.',
      'That one-week figure is BidTrust’s projected enterprise target, not a measured production outcome, and the simulator here is a conceptual illustration.',
    ],
    cues: [{ s: 0, focus: null, cursor: null }],
  },
  {
    id: '04-multimodal', chapter: 3, screen: 'ch4a', scroll: [0, 1],
    sentences: [
      'Now the core of the system: Superlinked multimodal intelligence.',
      'Each input format takes its own path.',
      'Scanned quotations are read by LightOnOCR, served on Superlinked.',
      'Voice notes are transcribed by Whisper, also on Superlinked.',
      'PDF text layers and Excel files are parsed by BidTrust’s own code. That part is not a Superlinked model.',
      'Qwen on Superlinked then extracts structured fields, such as product, quantity, unit price and tax, and flags anything missing.',
      'BGE-M3 matches inconsistent product names to the catalogue, and Qwen3 Reranker reads the best candidates more closely.',
    ],
    cues: [
      { s: 0, focus: null, cursor: null },
      { s: 2, focus: 'ch4-lane-scan' },
      { s: 3, focus: 'ch4-lane-voice' },
      { s: 4, focus: 'ch4-lane-excel' },
      { s: 5, focus: 'ch4-qwen' },
      { s: 6, focus: 'ch4-bge' },
    ],
  },
  {
    id: '04-benchmark', chapter: 3, screen: 'ch4c', scroll: [0, 1],
    sentences: [
      'Does it work? On forty held-out synthetic supplier item names, exact string matching found fifteen.',
      'The first Superlinked pipeline found twenty-eight. Adding the reranker raised that to thirty-nine of forty.',
      'These are synthetic test cases, and the figures are still being reconciled with the original test record.',
    ],
    cues: [{ s: 0, focus: null, cursor: null }],
  },
  {
    id: '04-playground', chapter: 3, screen: 'ch4d', scroll: [0, 1],
    sentences: [
      'You can pick any input format and follow its exact processing path.',
      'A voice note, for example, is transcribed, extracted and matched before any agent sees it.',
    ],
    cues: [
      { s: 0, cursor: 'ch4-pg-voice' },
      { s: 1, cursor: 'ch4-pg-voice', click: true },
    ],
  },
  {
    id: '05-retrieval', chapter: 4, screen: 'ch5a', scroll: [0, 1],
    sentences: [
      'Supplier inputs are only half of the story. The tender holds the requirements.',
      'BidTrust splits a sixty-page tender into page-tagged passages, and Superlinked indexes them with BGE-M3 embeddings.',
      'Hybrid retrieval combines meaning with exact keywords, so a term like six square millimetres is not missed.',
      'Qwen3 Reranker keeps only the most relevant passages.',
      'Reasoning answers from that evidence, with page citations. It runs on Groq, with Qwen on Superlinked as a fallback.',
      'Deterministic BidTrust rules then check compliance, and Qwen3Guard reviews supplier communication for safety.',
    ],
    cues: [
      { s: 0, focus: null, cursor: null },
      { s: 1, cursor: 'ch5-layer-ingest', click: true },
      { s: 2, cursor: 'ch5-layer-hybrid', click: true },
      { s: 3, cursor: 'ch5-layer-rerank', click: true },
      { s: 4, cursor: 'ch5-layer-reason', click: true },
      { s: 5, cursor: 'ch5-layer-guard', click: true },
    ],
  },
  {
    id: '05-evidence', chapter: 4, screen: 'ch5b', scroll: [0, 1],
    sentences: [
      'Each measurement here stands alone.',
      'Retrieval found the supporting evidence for every answerable question in the validation set.',
      'Thirteen of fourteen answers were grounded or correctly abstained, and ten of twelve cited the exact source page.',
    ],
    cues: [{ s: 0, focus: null, cursor: null }],
  },
  {
    id: '06-demo', chapter: 5, screen: 'ch6a', scroll: [0, 1],
    sentences: [
      'Let us watch one controlled, synthetic procurement.',
      'A sixty-page tender and three supplier quotations enter Superlinked.',
      'The four agents evaluate them.',
      'Narmada sent the cheapest quotation, but it is held, because mandatory procurement requirements were not met.',
      'Konkan revised its quotation after negotiation.',
      'When a product size was ambiguous, the RFI agent asked the supplier instead of guessing.',
      'Deccan is recommended under the documented procurement policy, and it waits for a person.',
    ],
    cues: [
      { s: 0, focus: null, cursor: null },
      { s: 1, focus: 'ch6-engine' },
      { s: 2, focus: null },
      { s: 3, focus: 'ch6-gate' },
      { s: 4, focus: 'ch6-neg' },
      { s: 5, focus: 'ch6-clar' },
      { s: 6, focus: 'ch6-approve' },
    ],
  },
  {
    id: '06-numbers', chapter: 5, screen: 'ch6b', scroll: [0, 1],
    sentences: [
      'In this scenario, Konkan moved from fourteen thousand seven hundred and fifty rupees to twelve thousand seven hundred and forty-four. That is a thirteen point six percent reduction.',
      'For the clarification, the supplier confirms four square millimetres, and technical evaluation continues.',
    ],
    cues: [
      { s: 0, focus: null, cursor: null },
      { s: 1, cursor: 'ch6-clar-4', click: true },
    ],
  },
  {
    id: '06-approval', chapter: 5, screen: 'ch6c', scroll: [0, 1],
    sentences: [
      'Nothing is committed automatically. A person reviews the recommendation and approves it.',
      'Here the purchase order is only a simulation. It makes no purchase, no payment and no supplier contact.',
    ],
    cues: [
      { s: 0, cursor: 'ch6-approve-btn', click: true },
      { s: 1, cursor: null },
    ],
  },
  {
    id: '07-impact', chapter: 6, screen: 'ch7a', scroll: [0, 1],
    sentences: [
      'So what does this mean for a business?',
      'On synthetic tests, the prototype matched thirty-nine of forty catalogue items, held ninety-five percent accuracy at five thousand products, and passed one hundred and seventy-one automated tests.',
      'BidTrust aims to cut repetitive administrative work and departmental waiting, while financial authorisation stays with people.',
    ],
    cues: [{ s: 0, focus: null, cursor: null }],
  },
  {
    id: '07-close', chapter: 6, screen: 'ch7d', scroll: [0, 1],
    sentences: [
      'Supplier inputs, Superlinked intelligence, specialised agents, policy validation and human approval, working as one system.',
      'That is BidTrust AI, powered by Superlinked. Thank you.',
    ],
    cues: [
      { s: 0, focus: 'ch7-sie' },
      { s: 1, focus: null },
    ],
  },
]
