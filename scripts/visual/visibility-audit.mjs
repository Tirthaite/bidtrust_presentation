#!/usr/bin/env node
/**
 * Visibility audit (development only).
 *
 * Measures how visible each illustrated component is at several points of
 * every screen's scroll timeline, and in the states that previously left
 * components faded: reverse scrolling, direct chapter links, Judge Mode
 * spotlight, pause, speed changes and exiting Judge Mode.
 *
 * For every visible SVG group that represents a component (data-focus groups,
 * .hot interactive objects, stations, modules), it computes the *effective*
 * opacity (product of the element's and all ancestors' opacity) and the
 * strongest saturate()/grayscale/brightness filter on the ancestor chain.
 *
 * A component is reported when, in a resting or Judge Mode state:
 *   - effective opacity < MIN_OPACITY, or
 *   - effective saturation < MIN_SAT, or
 *   - brightness > MAX_BRIGHT (washed out)
 * Entrance timelines at progress 0 are reported separately ("entering").
 *
 * Usage:
 *   node scripts/visual/visibility-audit.mjs [--url https://...] [--shots dir] [--vp 1440x900] [--out file.json]
 *   (default url serves ./dist through a route, like layout-audit.mjs)
 */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const require = createRequire((process.env.PW_CORE ?? '/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules') + '/')
const { chromium } = require('playwright-core')
const CHROME = process.env.CHROME ?? '/inner_container/opt/playwright/chromium_headless_shell-1232/chrome-headless-shell-linux64/chrome-headless-shell'
const URL = arg('--url', 'http://bt.local/')
const SHOTS = arg('--shots')
const OUT = arg('--out')
const [W, H] = arg('--vp', '1440x900').split('x').map(Number)
const PROGRESS = [0, 0.25, 0.5, 0.75, 1]
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', woff: 'font/woff', mp3: 'audio/mpeg', json: 'application/json' }
if (SHOTS) mkdirSync(SHOTS, { recursive: true })

function probe({ screen, MIN_OPACITY = 0.7, MIN_SAT = 0.6, MAX_BRIGHT = 1.12 }) {
  const vw = innerWidth
  const scr = document.querySelector(`.screen.${screen}`)
  if (!scr) return []
  const out = []
  // parse filter chain into numeric saturation/brightness
  const filt = (f) => {
    let sat = 1, bri = 1
    if (!f || f === 'none') return { sat, bri }
    for (const m of f.matchAll(/(saturate|grayscale|brightness|contrast)\(([^)]+)\)/g)) {
      const v = parseFloat(m[2]) * (m[2].includes('%') ? 0.01 : 1)
      if (m[1] === 'saturate') sat *= v
      if (m[1] === 'grayscale') sat *= 1 - v
      if (m[1] === 'brightness') bri *= v
    }
    return { sat, bri }
  }
  const sel = '[data-focus], .hot, .station, .mod, .sl-engine, .gate, .approval'
  const els = [...scr.querySelectorAll(`svg ${sel.split(', ').join(', svg ')}`)]
  const seen = new Set()
  for (const el of els) {
    const r = el.getBoundingClientRect()
    if (r.width < 12 || r.height < 12 || r.right < 0 || r.left > vw) continue
    let op = 1, sat = 1, bri = 1, worst = null
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a)
      const o = Number(cs.opacity)
      const attr = a.getAttribute?.('opacity')
      op *= o
      if (attr != null && !a.style.opacity) { /* computed already includes attribute */ }
      const f = filt(cs.filter)
      sat *= f.sat; bri *= f.bri
      if (o < 0.95 || f.sat < 0.95 || f.bri > 1.02) worst ??= { tag: (a.getAttribute?.('class') || a.tagName).toString().slice(0, 40), opacity: +o.toFixed(2), filter: cs.filter }
    }
    const id = el.getAttribute('data-focus') || el.getAttribute('data-cue') || el.getAttribute('aria-label')?.slice(0, 32) || (el.getAttribute('class') || '').split(' ').slice(0, 2).join('.')
    if (seen.has(id)) continue
    seen.add(id)
    if (op < MIN_OPACITY || sat < MIN_SAT || bri > MAX_BRIGHT) out.push({ id, opacity: +op.toFixed(2), sat: +sat.toFixed(2), bri: +bri.toFixed(2), cause: worst })
  }
  // explanatory copy (headline, intro, lists) of the screen must be fully readable while it is on view
  for (const el of scr.querySelectorAll('.ch-head .headline, .hero-title, .ch-copy > p, .d-head .headline')) {
    const r = el.getBoundingClientRect()
    if (r.right < 0 || r.left > vw || r.width < 4) continue
    let op = 1
    for (let a = el; a && a !== document.body; a = a.parentElement) op *= Number(getComputedStyle(a).opacity)
    if (op < 0.95) out.push({ id: 'copy:' + (el.textContent || '').slice(0, 28), opacity: +op.toFixed(2), sat: 1, bri: 1, cause: null })
  }
  return out
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-crash-reporter', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: W, height: H } })
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
const errs = []
page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)))
if (URL.startsWith('http://bt.local')) {
  const ROOT = join(process.cwd(), 'dist')
  await page.route('http://bt.local/**', (r) => {
    let p = r.request().url().replace('http://bt.local', '').split('#')[0].split('?')[0]
    if (p === '' || p === '/') p = '/index.html'
    const f = ROOT + decodeURIComponent(p)
    if (!existsSync(f)) return r.fulfill({ status: 404, body: '' })
    return r.fulfill({ body: readFileSync(f), contentType: types[f.split('.').pop()] ?? 'application/octet-stream' })
  })
}

const report = []
let judgeFocusSeen = 0
const add = (mode, screen, state, list) => { for (const x of list) report.push({ mode, screen, state, ...x }) }
const shot = async (name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 66 }) }

const boot = async (hash = '') => {
  await page.goto('about:blank')
  await page.goto(URL + hash, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => { sessionStorage.setItem('bt-welcome', '1') })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1600)
}
const yFor = (cls, p) => page.evaluate(([cls, p]) => {
  const s = document.querySelector(`.screen.${cls}`)
  const tr = document.querySelector('.track').getBoundingClientRect()
  const L = s.getBoundingClientRect().left - tr.left
  const hold = parseFloat(getComputedStyle(s).getPropertyValue('--hold')) || 0
  const sw = parseFloat(getComputedStyle(s).getPropertyValue('--sw')) || 1
  // non-hold screens animate while entering: from 15% visible to 90%
  const x = hold > 0 ? L + p * hold * innerWidth : L - 0.85 * innerWidth + p * (0.75 * innerWidth + (sw - 1) * innerWidth)
  return Math.max(0, x * 0.8 + 2)
}, [cls, p])
const scrollTo = async (y, wait = 1300) => { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(wait) }

// ── 1. Normal scrolling, forward ───────────────────────────────────────
await boot()
const screens = await page.evaluate(() => [...document.querySelectorAll('.screen')].filter((s) => s.querySelector('svg.iso-svg')).map((s) => s.className.replace('screen', '').trim().split(' ')[0]))
for (const cls of screens) {
  for (const p of PROGRESS) {
    await scrollTo(await yFor(cls, p))
    const v = await page.evaluate(probe, { screen: cls })
    add('scroll', cls, p === 0 ? 'p0-entering' : `p${p}`, v)
    if ([0, 0.5, 1].includes(p)) await shot(`scroll-${cls}-p${p}`)
  }
}

// ── 2. Reverse scrolling: end of chapter 7 back to each screen's end ─────
const last = await yFor(screens[screens.length - 1], 1)
await scrollTo(last, 900)
for (const cls of [...screens].reverse()) {
  await scrollTo(await yFor(cls, 1), 1100)
  add('reverse', cls, 'p1', await page.evaluate(probe, { screen: cls }))
  await scrollTo(await yFor(cls, 0.5), 1100)
  add('reverse', cls, 'p0.5', await page.evaluate(probe, { screen: cls }))
}
await shot('reverse-agents-p0.5')

// ── 3. Direct chapter links ─────────────────────────────────────────────
for (const slug of ['intro', 'problem', 'agents', 'multimodal', 'retrieval', 'demo', 'impact']) {
  await boot('#' + slug)
  await page.waitForTimeout(700)
  const cls = await page.evaluate((slug) => document.querySelector(`#${slug} .screen`).className.replace('screen', '').trim().split(' ')[0], slug)
  add('deeplink', cls, `#${slug}`, await page.evaluate(probe, { screen: cls }))
  await shot(`deeplink-${slug}`)
}

// ── 4. Judge Mode: spotlight states, pause, speed change, exit ──────────
await page.goto('about:blank'); await page.goto(URL, { waitUntil: 'domcontentloaded' })
await page.evaluate(() => { sessionStorage.clear(); localStorage.clear() })
await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1300)
const hasJudge = await page.getByRole('button', { name: 'Start Judge Mode' }).count()
if (hasJudge) {
  await page.getByRole('button', { name: 'Start Judge Mode' }).click()
  await page.waitForTimeout(600)
  const seek = (v) => page.evaluate((v) => { const el = document.querySelector('.jb-track input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })) }, v)
  const focusNow = () => page.evaluate(() => ({ focus: document.querySelector('.is-focused')?.getAttribute('data-focus') ?? null, screen: (() => { const f = document.querySelector('.is-focused'); return f ? f.closest('.screen').className.replace('screen', '').trim().split(' ')[0] : null })() }))
  // cue points: one focused moment per chapter (seconds, from narration.ts)
  for (const t of [12, 20, 45, 92, 105, 152, 175, 190, 268, 285, 300, 350]) {
    await seek(t); await page.waitForTimeout(2600)
    const f = await focusNow()
    if (!f.screen) continue
    // neighbours may be eased back by the spotlight, but must stay above the same visibility floor
    const v = await page.evaluate(probe, { screen: f.screen })
    add('judge', f.screen, `t${t}:${f.focus}`, v)
    judgeFocusSeen++
    if ([20, 92, 152, 285].includes(t)) await shot(`judge-t${t}-${f.focus}`)
  }
  // pause mid-spotlight, then change speed, then exit: everything must come back
  await seek(92); await page.waitForTimeout(2400)
  await page.getByRole('button', { name: 'Pause', exact: true }).click(); await page.waitForTimeout(500)
  let f = await focusNow()
  if (f.screen) add('judge-paused', f.screen, 'paused', await page.evaluate(probe, { screen: f.screen }))
  if (await page.locator('.jb-speed select').count()) {
    await page.selectOption('.jb-speed select', '2'); await page.getByRole('button', { name: 'Play', exact: true }).click(); await page.waitForTimeout(1500)
  }
  await page.getByRole('button', { name: 'Exit Judge Mode' }).last().click(); await page.waitForTimeout(1500)
  const s = await page.evaluate(() => document.querySelector('.screen.ch3a') ? 'ch3a' : null)
  const left = await page.evaluate(() => ({ hasFocus: document.querySelectorAll('.has-focus').length, isFocused: document.querySelectorAll('.is-focused').length, camTransforms: [...document.querySelectorAll('.iso-camera')].filter((c) => c.style.transform).length }))
  add('judge-exit', s, 'after-exit', await page.evaluate(probe, { screen: s }))
  if (left.hasFocus || left.isFocused || left.camTransforms) report.push({ mode: 'judge-exit', screen: s, state: 'leftovers', id: 'spotlight/camera', ...left })
  await shot('judge-after-exit')
}

await browser.close()
const summary = {}
for (const r of report) { const k = `${r.mode} ${r.state.startsWith('p0-') ? 'entering' : ''}`.trim(); summary[k] = (summary[k] ?? 0) + 1 }
console.log(JSON.stringify({ findings: report.length, summary, judgeSpotlightsChecked: judgeFocusSeen, errs }, null, 1))
for (const r of report.slice(0, Number(arg('--top', 400)))) console.log(`${r.mode}\t${r.screen}\t${r.state}\t${r.id}\top=${r.opacity} sat=${r.sat} bri=${r.bri}\t${r.cause ? r.cause.tag + ' ' + r.cause.opacity + ' ' + r.cause.filter : JSON.stringify(r).slice(0, 80)}`)
if (OUT) writeFileSync(OUT, JSON.stringify({ report, errs }, null, 1))
process.exitCode = report.length ? 1 : 0
