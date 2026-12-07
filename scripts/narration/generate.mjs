#!/usr/bin/env node
/**
 * Build-time narration generator (development only, never shipped to the browser).
 *
 *   DEEPGRAM_API_KEY=... node --experimental-strip-types scripts/narration/generate.mjs
 *
 * Reads src/data/narration.ts, calls Deepgram Aura TTS once per segment and
 * writes public/narration/<id>.mp3 plus src/data/narration-manifest.json with
 * durations. Segments whose text and voice are unchanged are skipped, so the
 * API is only called when the script changes.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const key = process.env.DEEPGRAM_API_KEY
const model = process.env.DEEPGRAM_TTS_MODEL || 'aura-2-thalia-en'
const BITRATE = 48000
if (!key) {
  console.error('DEEPGRAM_API_KEY is not set. Export it in your shell; never commit it.')
  process.exit(1)
}

const { narration } = await import(join(root, 'src/data/narration.ts'))
const outDir = join(root, 'public/narration')
const manifestPath = join(root, 'src/data/narration-manifest.json')
mkdirSync(outDir, { recursive: true })
const old = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { segments: {} }
const manifest = { model, bitrate: BITRATE, segments: {} }

for (const seg of narration) {
  const text = seg.sentences.join(' ')
  const hash = createHash('sha1').update(model + '|' + text).digest('hex').slice(0, 12)
  const file = join(outDir, `${seg.id}.mp3`)
  const prev = old.segments?.[seg.id]
  if (prev && prev.hash === hash && existsSync(file)) {
    manifest.segments[seg.id] = prev
    console.log(`= ${seg.id} (cached, ${prev.duration.toFixed(1)}s)`)
    continue
  }
  const res = await fetch(`https://api.deepgram.com/v1/speak?model=${encodeURIComponent(model)}&encoding=mp3&bitrate=${BITRATE}`, {
    method: 'POST',
    headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error(`Deepgram ${res.status} for ${seg.id}: ${(await res.text()).slice(0, 200)}`)
  const buf = Buffer.from(await res.arrayBuffer())
  writeFileSync(file, buf)
  // Aura MP3 output is constant bitrate, so duration follows from size.
  const duration = (buf.length * 8) / BITRATE
  // Sentence weights for caption timing (characters, plus a pause per sentence).
  const weights = seg.sentences.map((s) => s.length + 12)
  manifest.segments[seg.id] = { hash, duration: Number(duration.toFixed(3)), bytes: buf.length, weights }
  console.log(`+ ${seg.id} ${duration.toFixed(1)}s ${(buf.length / 1024).toFixed(0)} KB`)
}

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
const total = Object.values(manifest.segments).reduce((a, s) => a + s.duration, 0)
console.log(`Total narration: ${(total / 60).toFixed(1)} min`)
