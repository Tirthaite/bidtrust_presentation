#!/usr/bin/env node
/**
 * Development-only visual research helper. Not part of the website bundle.
 *
 * Usage: TAVILY_API_KEY=... node scripts/research/tavily.mjs "query one" "query two"
 *
 * - basic search depth, 5 results, no raw content
 * - responses are filtered, de-duplicated and truncated before printing
 * - results are cached in .cache/tavily/ (gitignored) so queries are not repeated
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const key = process.env.TAVILY_API_KEY
if (!key) {
  console.error('TAVILY_API_KEY is not set. Export it in your shell; never commit it.')
  process.exit(1)
}

const CACHE = join(process.cwd(), '.cache', 'tavily')
mkdirSync(CACHE, { recursive: true })

const SKIP = /pinterest|youtube|facebook|instagram|freepik|shutterstock|istock|vecteezy|adobe\.stock|dreamstime/i
const seen = new Set()

async function search(query) {
  const file = join(CACHE, createHash('sha1').update(query).digest('hex') + '.json')
  let data
  if (existsSync(file)) data = JSON.parse(readFileSync(file, 'utf8'))
  else {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, search_depth: 'basic', max_results: 5, include_raw_content: false, include_images: false }),
    })
    if (!res.ok) throw new Error(`Tavily ${res.status}`)
    data = await res.json()
    writeFileSync(file, JSON.stringify(data))
  }
  console.log(`\n# ${query}`)
  for (const r of data.results ?? []) {
    const host = new URL(r.url).host
    if (SKIP.test(host) || seen.has(r.url)) continue
    seen.add(r.url)
    console.log(`- ${r.url} | ${r.title.slice(0, 70)} | ${(r.content ?? '').replace(/\s+/g, ' ').slice(0, 120)}`)
  }
}

for (const q of process.argv.slice(2)) await search(q)
