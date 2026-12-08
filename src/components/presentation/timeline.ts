/**
 * Global narration timeline. Segment durations come from the generated audio
 * (manifest at build time, corrected by the real media duration at runtime),
 * so every cue is positioned on the audio clock rather than guessed timeouts.
 */
import { narration, type Cue, type Segment } from '../../data/narration'
import manifest from '../../data/narration-manifest.json'

export interface TSeg extends Segment {
  index: number
  start: number
  dur: number
  /** Sentence start offsets within the segment (seconds). */
  sStart: number[]
  src: string
}

const M = manifest as { segments: Record<string, { duration: number; weights: number[] }> }

const build = (): TSeg[] => {
  let t = 0
  return narration.map((seg, index) => {
    const m = M.segments[seg.id]
    const weights = m?.weights ?? seg.sentences.map((s) => s.length + 12)
    const dur = m?.duration ?? weights.reduce((a, b) => a + b, 0) / 15
    const s: TSeg = { ...seg, index, start: t, dur, sStart: [], src: `${import.meta.env.BASE_URL}narration/${seg.id}.mp3` }
    t += dur
    return s
  }).map(withSentences)
}

function withSentences(s: TSeg): TSeg {
  const weights = s.sentences.map((x) => x.length + 12)
  const total = weights.reduce((a, b) => a + b, 0)
  let acc = 0
  s.sStart = weights.map((w) => {
    const v = (acc / total) * s.dur
    acc += w
    return v
  })
  return s
}

export const timeline: TSeg[] = build()

export const totalDuration = () => timeline.reduce((a, s) => a + s.dur, 0)

/** Correct a segment's duration once the browser reports the real media length. */
export function setRealDuration(index: number, dur: number) {
  if (!Number.isFinite(dur) || dur <= 0) return
  const s = timeline[index]
  if (Math.abs(s.dur - dur) < 0.05) return
  s.dur = dur
  withSentences(s)
  let t = 0
  for (const x of timeline) { x.start = t; t += x.dur }
}

export function locate(t: number): { seg: TSeg; local: number } {
  const total = totalDuration()
  const tt = Math.max(0, Math.min(total - 0.001, t))
  const seg = timeline.find((s) => tt >= s.start && tt < s.start + s.dur) ?? timeline[timeline.length - 1]
  return { seg, local: tt - seg.start }
}

export const sentenceAt = (seg: TSeg, local: number) => {
  let i = 0
  for (let k = 0; k < seg.sStart.length; k++) if (local >= seg.sStart[k]) i = k
  return i
}

/** Latest value of a cue field at or before sentence `s` (undefined if never set). */
export function cueState<K extends keyof Cue>(seg: TSeg, s: number, key: K): Cue[K] | undefined {
  let v: Cue[K] | undefined
  for (const c of seg.cues) if (c.s <= s && key in c) v = c[key]
  return v
}

/** Caption chunk (≤ 10 words) for the current moment. */
export function captionAt(seg: TSeg, local: number): string {
  const i = sentenceAt(seg, local)
  const sentence = seg.sentences[i]
  const end = i + 1 < seg.sStart.length ? seg.sStart[i + 1] : seg.dur
  const words = sentence.split(' ')
  const n = Math.max(1, Math.ceil(words.length / 10))
  const per = Math.ceil(words.length / n)
  const k = Math.min(n - 1, Math.floor(((local - seg.sStart[i]) / Math.max(0.01, end - seg.sStart[i])) * n))
  return words.slice(k * per, (k + 1) * per).join(' ')
}

export const chapterStart = (chapter: number) => timeline.find((s) => s.chapter >= chapter)?.start ?? 0
