/**
 * Responsibilities of every model and technology shown in the presentation.
 * "owner" drives colour coding: coral = Superlinked SIE, blue = BidTrust
 * agents / application, neutral = supporting infrastructure.
 */
export type Owner = 'superlinked' | 'bidtrust' | 'groq' | 'vapi' | 'infra'

export interface ModelInfo {
  id: string
  name: string
  /** Exact identifier style shown in JetBrains Mono. */
  code: string
  owner: Owner
  role: string
}

export const models: ModelInfo[] = [
  { id: 'lightonocr', name: 'LightOnOCR', code: 'lightonocr', owner: 'superlinked', role: 'Scanned document and photo text extraction' },
  { id: 'whisper', name: 'Whisper Large V3 Turbo', code: 'whisper-large-v3-turbo', owner: 'superlinked', role: 'Supplier audio transcription' },
  { id: 'qwen', name: 'Qwen', code: 'qwen', owner: 'superlinked', role: 'Structured field extraction and reasoning fallback' },
  { id: 'bge-m3', name: 'BGE-M3', code: 'bge-m3', owner: 'superlinked', role: 'Semantic embeddings for retrieval and matching' },
  { id: 'reranker', name: 'Qwen3 Reranker', code: 'qwen3-reranker', owner: 'superlinked', role: 'Candidate and evidence reranking' },
  { id: 'guard', name: 'Qwen3Guard', code: 'qwen3guard', owner: 'superlinked', role: 'Supplier communication safety review' },
  { id: 'groq', name: 'Groq', code: 'groq', owner: 'groq', role: 'Primary reasoning and generation' },
  { id: 'vapi', name: 'Vapi', code: 'vapi', owner: 'vapi', role: 'Browser-based supplier calling' },
  { id: 'python', name: 'Python parsers', code: 'python', owner: 'bidtrust', role: 'Local spreadsheet parsing and deterministic processing' },
  { id: 'flask', name: 'Flask', code: 'flask', owner: 'bidtrust', role: 'Procurement orchestration and backend APIs' },
  { id: 'mongodb', name: 'MongoDB', code: 'mongodb', owner: 'infra', role: 'Procurement records and workflow state' },
  { id: 'react', name: 'React', code: 'react', owner: 'bidtrust', role: 'Procurement application interface' },
]

/** Chapter 05: the eight-layer retrieval, reasoning and trust stack. */
export interface StackLayer {
  id: string
  index: string
  title: string
  model: string
  owner: Owner
  business: string
  engineering: string
  input: string
  output: string
  why: string
  benefit: string
  example: string
  /** Benchmark ids from benchmarks.ts that support this layer. */
  evidence: string[]
  /** Anything about this description that still needs checking against the code. */
  verificationNote?: string
}

export const stackLayers: StackLayer[] = [
  {
    id: 'ingest',
    index: '01',
    title: 'Tender ingestion',
    model: 'Parsing · LightOnOCR for scans',
    owner: 'bidtrust',
    business: 'A long tender is split into small, labelled passages so the right page can be found later.',
    engineering:
      'Pages are extracted (OCR via LightOnOCR on SIE for scanned pages), split into chunks, and each chunk keeps page number and source document metadata for citation.',
    input: '60-page synthetic tender (PDF)',
    output: 'Chunks with { doc_id, page, section, text }',
    why: 'Answers must cite the page they came from.',
    benefit: 'Evaluators can check every claim against the tender.',
    example: 'Tender clause on FRLS cable specification, tagged with its page number.',
    evidence: ['wf-tender'],
  },
  {
    id: 'embed',
    index: '02',
    title: 'BGE-M3 embeddings',
    model: 'BGE-M3 · Superlinked SIE',
    owner: 'superlinked',
    business: 'Each passage, product and question is turned into a numeric fingerprint of its meaning.',
    engineering:
      'Tender chunks, catalogue entries and user queries are encoded with BGE-M3 served on Superlinked SIE. The same encoder is used for both sides so similarity scores are comparable.',
    input: 'Tender chunks · catalogue items · queries',
    output: 'Embedding vectors',
    why: 'Suppliers and tenders describe the same item in different words.',
    benefit: '"4mm flame-retardant cable" can find "4 sq mm FRLS wire".',
    example: 'Query "fire-safe cable spec" lands near the FRLS clause.',
    evidence: ['match-sie-original', 'catalogue-size'],
  },
  {
    id: 'hybrid',
    index: '03',
    title: 'Hybrid retrieval',
    model: 'Dense + sparse retrieval',
    owner: 'superlinked',
    business: 'Search by meaning and by exact words at the same time, then combine the results.',
    engineering:
      'Dense semantic similarity is combined with sparse keyword scoring so exact terms (sizes, standards, part numbers) and paraphrases both surface. The two candidate lists are fused into one ranked set.',
    input: 'Query embedding + query terms',
    output: 'Top-k candidate passages',
    why: 'Meaning alone can miss exact terms like "6 sq mm"; keywords alone miss paraphrases.',
    benefit: 'Fewer missed requirements.',
    example: '"FRLS" keyword hits + semantic hits on "low smoke" are merged.',
    evidence: ['tender-recall'],
    verificationNote: 'Fusion method and sparse scorer to be confirmed against the implementation.',
  },
  {
    id: 'rerank',
    index: '04',
    title: 'Qwen3 Reranker',
    model: 'Qwen3 Reranker · Superlinked SIE',
    owner: 'superlinked',
    business: 'A second, more careful reader re-orders the candidates and keeps only the best evidence.',
    engineering:
      'Each (query, candidate) pair is scored by Qwen3 Reranker on SIE. Candidates are re-ordered by relevance and trimmed, which reduces the context sent to the reasoning model.',
    input: 'Top-k candidates',
    output: 'Re-ordered, trimmed evidence set',
    why: 'Initial retrieval is fast but noisy.',
    benefit: 'Higher matching accuracy and smaller, cheaper reasoning prompts.',
    example: 'Catalogue matching rose from 28/40 to 39/40 after optimization.',
    evidence: ['match-sie-optimized', 'tender-context'],
  },
  {
    id: 'reason',
    index: '05',
    title: 'Grounded reasoning',
    model: 'Groq (primary) · Qwen on SIE (fallback)',
    owner: 'groq',
    business: 'The AI answers only from the selected evidence and says so when the tender does not contain the answer.',
    engineering:
      'Selected evidence is passed to Groq for reasoning and generation. If Groq is rate-limited or unavailable, the request falls back to Qwen on Superlinked SIE. Answers carry page citations, and the model is instructed to abstain when evidence is missing.',
    input: 'Question + reranked evidence',
    output: 'Answer with citations, or abstention',
    why: 'Unsupported answers are worse than no answer in procurement.',
    benefit: 'Every conclusion can be traced to a tender page.',
    example: '13/14 validation questions grounded or correctly abstained.',
    evidence: ['tender-grounded', 'tender-page', 'tender-auto'],
    verificationNote: 'Rate-limit handling details to be confirmed against the implementation.',
  },
  {
    id: 'policy',
    index: '06',
    title: 'Procurement policy engine',
    model: 'BidTrust rules (Python)',
    owner: 'bidtrust',
    business: 'Fixed business rules check the numbers and the mandatory requirements. No AI guesswork here.',
    engineering:
      'Application-level Python logic computes GST, totals and budget fit, compares commercial terms, checks mandatory compliance and supplier eligibility, and places rule-based holds. This is BidTrust code, not a Superlinked responsibility.',
    input: 'Structured quotations + extracted requirements',
    output: 'Eligibility status, holds, comparable totals',
    why: 'Financial and compliance decisions must be repeatable and auditable.',
    benefit: 'The cheapest bid cannot win if it breaks a mandatory rule.',
    example: 'Narmada (₹10,030) placed on hold for mandatory non-compliance.',
    evidence: [],
  },
  {
    id: 'guard',
    index: '07',
    title: 'Qwen3Guard',
    model: 'Qwen3Guard · Superlinked SIE',
    owner: 'superlinked',
    business: 'Messages to and from suppliers are screened for unsafe content before they are used or sent.',
    engineering:
      'Supplier communication is passed through Qwen3Guard on SIE as a safety-classification step. It does not validate financial figures and is not claimed to cover live voice calls end to end.',
    input: 'Supplier messages · drafted replies',
    output: 'Safe / flagged classification',
    why: 'Agents communicate with external parties.',
    benefit: 'Reduces the risk of unsafe automated communication.',
    example: 'A drafted clarification request is screened before sending.',
    evidence: [],
    verificationNote: 'Exact coverage (which message types are screened) to be confirmed.',
  },
  {
    id: 'decision',
    index: '08',
    title: 'Evidence-backed recommendation',
    model: 'Procurement Supervisor',
    owner: 'bidtrust',
    business: 'One recommendation, with the evidence, the numbers, the compliance status and who must approve it.',
    engineering:
      'The supervisor aggregates agent results, policy outcomes and citations into a structured recommendation object with human_approval_required = true. No financial commitment is made without approval.',
    input: 'Agent results + policy outcomes + citations',
    output: 'Recommendation JSON awaiting approval',
    why: 'Decision makers need the reasoning, not just the answer.',
    benefit: 'Faster approval with a full audit trail.',
    example: 'Deccan recommended at ₹13,216, approval pending.',
    evidence: [],
  },
]
