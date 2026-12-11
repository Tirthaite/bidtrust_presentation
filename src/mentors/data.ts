/**
 * Content for the /mentors presentation. Short visual labels only: the
 * speaker explains everything verbally.
 */
import { submissionLinks } from '../data/submission'
import { benchmarkById } from '../data/benchmarks'

export interface SlideMeta { slug: string; short: string; bg: string }

/** Backgrounds reuse the chapter tints of the main presentation (data/chapters.ts). */
export const slides: SlideMeta[] = [
  { slug: 'contradiction', short: 'Contradiction', bg: '#FAF9F6' },
  { slug: 'today', short: 'Today', bg: '#F2E6DC' },
  { slug: 'bidtrust', short: 'BidTrust AI', bg: '#F1F4FD' },
  { slug: 'retrieval', short: 'Retrieval', bg: '#F4F2FC' },
  { slug: 'authority', short: 'Authority', bg: '#FAF9F6' },
  { slug: 'live', short: 'Live demo', bg: '#F6F1E9' },
]

/**
 * Live application URL. Not present in the repository at the time of writing:
 * set `url` on the 'app' entry in src/data/submission.ts (also used by
 * Chapter 07), or provide VITE_BIDTRUST_APP_URL at build time.
 */
export const DEMO_URL: string | undefined = (import.meta.env.VITE_BIDTRUST_APP_URL as string | undefined) || submissionLinks.find((l) => l.id === 'app')?.url

/** Section 5 model capabilities (Superlinked-served). */
export const intelligence = [
  { id: 'ocr', name: 'LightOnOCR', role: 'scanned documents', kind: 'ocr' },
  { id: 'qwen', name: 'Qwen 27B', role: 'structured extraction', kind: 'qwen' },
  { id: 'bge', name: 'BGE-M3', role: 'semantic embeddings', kind: 'bge' },
  { id: 'rerank', name: 'Qwen Reranker', role: 'evidence ranking', kind: 'rerank' },
  { id: 'deepseek', name: 'DeepSeek', role: 'negotiation reasoning', kind: 'reason' },
  { id: 'whisper', name: 'Whisper', role: 'speech transcription', kind: 'whisper' },
  { id: 'guard', name: 'Qwen Guard', role: 'safety screening', kind: 'guard' },
] as const

const matchBefore = benchmarkById('match-sie-original')?.display ?? '70%'
const matchAfter = benchmarkById('match-sie-optimized')?.display ?? '97.5%'

/** Controlled prototype results shown in Section 5. */
export const proof: { value: string; from?: string; label: string }[] = [
  { from: matchBefore, value: matchAfter, label: 'catalogue matching accuracy' },
  { value: '50.8%', label: 'fewer reranking input tokens' },
  { value: '366', label: 'automated tests passed' },
]

export const suppliers = ['Narmada', 'Deccan', 'Konkan'] as const
