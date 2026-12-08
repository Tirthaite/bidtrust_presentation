#!/usr/bin/env node
/**
 * Layout audit (development only).
 *
 * Opens the production build in headless Chromium at several viewport sizes,
 * visits every screen of every chapter (including expanded/interactive states)
 * and reports:
 *   - content hidden behind, or pushed under, the fixed header / bottom nav
 *   - content that is clipped without a scroll container to reach it
 *   - content wider than its own stage (horizontal clipping)
 *   - illustration content that falls outside its SVG viewBox
 *   - page-level horizontal overflow on narrow screens
 *
 * Usage (after `npm run build`):
 *   PW_CORE=/path/to/playwright-core CHROME=/path/to/chrome-headless-shell \
 *     node scripts/visual/layout-audit.mjs [--shots dir] [--vp 1440x900,1366x768] [--only ch5a,ch6c]
 */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const require = createRequire((process.env.PW_CORE ?? '/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules') + '/')
const { chromium } = require('playwright-core')
const CHROME = process.env.CHROME ?? '/inner_container/opt/playwright/chromium_headless_shell-1232/chrome-headless-shell-linux64/chrome-headless-shell'
const ROOT = join(process.cwd(), 'dist')
const SHOTS = arg('--shots')
const ONLY = arg('--only')?.split(',')
const VPS = (arg('--vp', '1920x1080,1440x900,1366x768,1280x720,1024x700,768x1024,390x844')).split(',').map((s) => s.split('x').map(Number))
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', woff: 'font/woff', mp3: 'audio/mpeg', json: 'application/json' }
if (SHOTS) mkdirSync(SHOTS, { recursive: true })

/** Interactive states per screen class. Each runs in the page context of that screen. */
const STATES = {
  ch2b: [0, 1, 2].map((i) => ({ name: `case-${i}`, act: (p) => p.locator('.ch2b .exhibit-hit').nth(i).click() })),
  ch3a: [{ name: 'inspector-supervisor', act: (p) => p.locator('.ch3a .agent-list button').last().click() }],
  ch3b: [{ name: 'expand', act: (p) => p.locator('.ch3b .expand-btn').first().click() }],
  ch4c: [{ name: 'expand', act: (p) => p.locator('.ch4c .expand-btn').first().click() }],
  ch4d: ['Scanned quotation', 'Excel', 'Voice', 'PDF', 'WhatsApp'].map((n) => ({ name: `format-${n}`, act: (p) => p.locator('.ch4d .pg-picker button', { hasText: n.split(' ')[0] }).first().click() })),
  ch5a: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ name: `layer-${i + 1}-eng`, act: async (p) => { await p.locator('.ch5a .segmented button', { hasText: 'Engineering' }).click(); await p.locator('.ch5a .ex-nav button').nth(i).click() } })),
  ch5b: [{ name: 'expand-all', act: async (p) => { const n = await p.locator('.ch5b .expand-btn').count(); for (let i = 0; i < n; i++) await p.locator('.ch5b .expand-btn').nth(i).click() } }],
  ch6b: [
    { name: 'inspector-supplier', act: (p) => p.locator('.ch6b .sup-list button').first().click() },
    { name: 'clarification', act: (p) => p.locator('.ch6b .options .btn', { hasText: '4 sq mm' }).click() },
  ],
  ch6c: [{ name: 'approved-po', act: (p) => p.locator('.ch6c .btn.primary').click() }],
}

const probe = ({ stateIsStart, only }) => {
  const q = (s, r = document) => [...r.querySelectorAll(s)]
  const hud = document.querySelector('.hud-top').getBoundingClientRect()
  const bot = document.querySelector('.hud-bottom').getBoundingClientRect()
  const vw = window.innerWidth
  const horizontal = document.querySelector('.app').classList.contains('layout-horizontal')
  const out = []
  const name = (e) => (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase())
  const clipsY = (e) => { const o = getComputedStyle(e).overflowY; return o !== 'visible' }
  const clipsX = (e) => { const o = getComputedStyle(e).overflowX; return o !== 'visible' }

  // In the stacked layout every screen is in the DOM at once; only the one under test has played its timeline.
  const stages = q('.stage').filter((s) => { const r = s.getBoundingClientRect(); return r.right > 4 && r.left < vw - 4 && (horizontal || s.parentElement.classList.contains(only)) })
  for (const stage of stages) {
    const sr = stage.getBoundingClientRect()
    const screenCls = stage.parentElement.className.replace('screen', '').trim()
    for (const e of q('*', stage)) {
      if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue
      const cs = getComputedStyle(e)
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue
      const r = e.getBoundingClientRect()
      if (r.width < 2 || r.height < 2) continue
      if (r.right < 2 || r.left > vw - 2) continue // belongs to a neighbouring screen
      // skip anything inside a clipping/scrolling ancestor (that ancestor is checked itself)
      let inClip = false
      for (let a = e.parentElement; a && a !== stage; a = a.parentElement) {
        if (clipsY(a) || (a.classList.contains('iso-camera') && a.classList.contains('has-focus'))) { inClip = true; break }
      }
      // content that is still invisible at the start of an entrance animation does not count
      let alpha = 1
      for (let a = e; a && a !== document.body; a = a.parentElement) alpha *= Number(getComputedStyle(a).opacity)
      if (stateIsStart && alpha < 0.05) continue
      if (!inClip && horizontal) {
        if (r.bottom > bot.top + 1) out.push({ kind: 'under-bottom-nav', screen: screenCls, el: name(e), by: Math.round(r.bottom - bot.top) })
        else if (r.top < hud.bottom - 1) out.push({ kind: 'under-header', screen: screenCls, el: name(e), by: Math.round(hud.bottom - r.top) })
      }
      let inClipX = false
      for (let a = e.parentElement; a && a !== stage; a = a.parentElement) if (clipsX(a)) { inClipX = true; break }
      if (!inClipX && horizontal && !e.closest('.scene')) {
        if (r.right > sr.right + 2) out.push({ kind: 'wider-than-stage', screen: screenCls, el: name(e), by: Math.round(r.right - sr.right) })
        else if (r.left < sr.left - 2) out.push({ kind: 'left-of-stage', screen: screenCls, el: name(e), by: Math.round(sr.left - r.left) })
      }
    }
    // illustrations: content outside the viewBox
    for (const svg of q('svg[viewBox]', stage).filter((v) => !v.classList.contains('lucide') && !v.closest('button'))) {
      const r = svg.getBoundingClientRect()
      if (r.right < 2 || r.left > vw - 2) continue
      const vb = svg.viewBox.baseVal
      if (stateIsStart) continue // entrance animations start with content offset on purpose
    const hide = q('[aria-hidden="true"], .packet, .chip', svg)
      const prev = hide.map((h) => h.style.display)
      hide.forEach((h) => { if (h.closest('defs') == null) h.style.display = 'none' })
      let b
      try { b = svg.getBBox() } catch { b = null }
      hide.forEach((h, i) => { h.style.display = prev[i] })
      if (!b) continue
      const over = { l: vb.x - b.x, t: vb.y - b.y, r: b.x + b.width - (vb.x + vb.width), b: b.y + b.height - (vb.y + vb.height) }
      const m = Math.max(over.l, over.t, over.r, over.b)
      if (m > 3) out.push({ kind: 'illustration-outside-viewbox', screen: screenCls, el: (svg.getAttribute('aria-label') ?? svg.parentElement?.className ?? 'svg').toString().slice(0, 40), by: Math.round(m), sides: Object.entries(over).filter(([, v]) => v > 3).map(([k, v]) => `${k}${Math.round(v)}`).join(',') })
    }


    // scroll containers must themselves sit inside the safe area
    if (horizontal) {
      for (const e of q('*', stage)) {
        const cs = getComputedStyle(e)
        if (!(cs.overflowY === 'auto' || cs.overflowY === 'scroll') || cs.position === 'fixed') continue
        const r = e.getBoundingClientRect()
        if (r.width < 2 || r.right < 2 || r.left > vw - 2) continue
        if (r.bottom > bot.top + 1) out.push({ kind: 'scroller-under-bottom-nav', screen: screenCls, el: name(e), by: Math.round(r.bottom - bot.top) })
        if (r.top < hud.bottom - 1) out.push({ kind: 'scroller-under-header', screen: screenCls, el: name(e), by: Math.round(hud.bottom - r.top) })
        // content wider than its scroll region would be silently cut off
        if (cs.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 2) out.push({ kind: 'region-clips-horizontally', screen: screenCls, el: name(e), by: e.scrollWidth - e.clientWidth })
      }
    }
  }

  // fixed inspector must clear both bars
  const insp = document.querySelector('.inspector')
  if (insp) {
    const r = insp.getBoundingClientRect()
    if (r.bottom > bot.top + 1) out.push({ kind: 'inspector-under-bottom-nav', el: '.inspector', by: Math.round(r.bottom - bot.top) })
    if (r.top < hud.bottom - 1) out.push({ kind: 'inspector-under-header', el: '.inspector', by: Math.round(hud.bottom - r.top) })
    if (insp.scrollHeight > insp.clientHeight + 1 && getComputedStyle(insp).overflowY === 'visible') out.push({ kind: 'inspector-clipped', el: '.inspector', by: insp.scrollHeight - insp.clientHeight })
  }
  // bottom nav stays visible and on top
  const mid = document.elementFromPoint(vw / 2, bot.top + bot.height / 2)
  if (!mid || !mid.closest('.hud-bottom')) out.push({ kind: 'bottom-nav-covered', el: mid ? name(mid) : 'none', by: 0 })

  if (document.documentElement.scrollWidth > vw + 1) out.push({ kind: 'page-horizontal-overflow', el: 'html', by: document.documentElement.scrollWidth - vw })
  return out
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-crash-reporter'] })
const report = []
let shotN = 0
const JSONOUT = arg('--out')

await Promise.all(VPS.map(async ([W, H]) => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H } })
  const page = await ctx.newPage()
  await page.route('http://bt.local/**', (r) => {
    let p = r.request().url().replace('http://bt.local', '').split('#')[0].split('?')[0]
    if (p === '' || p === '/') p = '/index.html'
    const f = ROOT + decodeURIComponent(p)
    if (!existsSync(f)) return r.fulfill({ status: 404, body: '' })
    return r.fulfill({ body: readFileSync(f), contentType: types[f.split('.').pop()] ?? 'application/octet-stream' })
  })
  page.setDefaultTimeout(6000)
  await page.goto('http://bt.local/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => { sessionStorage.setItem('bt-welcome', '1'); localStorage.clear() })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1500)
  const layout = await page.evaluate(() => [...document.querySelector('.app').classList].find((c) => c.startsWith('layout-')))
  const screens = await page.evaluate(() => [...document.querySelectorAll('.screen')].map((s) => s.className.replace('screen', '').trim().split(' ')[0]))

  const goTo = async (cls, p) => {
    if (layout === 'layout-horizontal') {
      const y = await page.evaluate(([cls, p]) => {
        const s = document.querySelector(`.screen.${cls}`)
        const tr = document.querySelector('.track').getBoundingClientRect()
        const L = s.getBoundingClientRect().left - tr.left
        const hold = parseFloat(getComputedStyle(s).getPropertyValue('--hold')) || 0
        const sw = parseFloat(getComputedStyle(s).getPropertyValue('--sw')) || 1
        const x = L + (hold > 0 ? p * hold * innerWidth : p * (sw - 1) * innerWidth)
        return x * 0.8 + 2 - (s.getBoundingClientRect().left - tr.left > 0 ? 0 : 0)
      }, [cls, p])
      await page.evaluate((y) => window.scrollTo(0, y), y)
      await page.waitForTimeout(1100)
    } else {
      await page.evaluate((cls) => document.querySelector(`.screen.${cls} .stage`).scrollIntoView({ block: 'start' }), cls)
      await page.waitForTimeout(4300) // vertical layout plays timelines on enter
    }
  }
  const record = async (cls, state, extra) => {
    const v = await page.evaluate(probe, { stateIsStart: state === 'rest-p0', only: cls })
    for (const x of v) report.push({ vp: `${W}x${H}`, layout: layout.replace('layout-', ''), screen: cls, state, ...x })
    if (SHOTS && (v.length || process.argv.includes('--allshots')) && shotN < 400) { shotN++; await page.screenshot({ path: join(SHOTS, `${W}x${H}-${cls}-${state}.jpg`), type: 'jpeg', quality: 62 }) }
    return v.length
  }

  for (const cls of screens) {
    if (ONLY && !ONLY.includes(cls)) continue
    for (const p of [0, 1]) {
      await goTo(cls, p)
      await record(cls, `rest-p${p}`)
    }
    await goTo(cls, 1)
    for (const st of STATES[cls] ?? []) {
      try {
        try { await st.act(page) } catch { await goTo(cls, 0); await st.act(page) } // target may sit in the part of a wide screen that is off-screen
        await page.waitForTimeout(450)
        await record(cls, st.name)
      } catch (e) {
        report.push({ vp: `${W}x${H}`, screen: cls, state: st.name, kind: 'interaction-failed', el: String(e).split('\n')[0].slice(0, 80), by: 0 })
      }
      await page.keyboard.press('Escape').catch(() => {})
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(800)
      await goTo(cls, 1)
    }
  }
  await ctx.close()
}))
await browser.close()

// de-duplicate and summarise
const key = (r) => [r.vp, r.screen, r.state, r.kind, r.el].join('|')
const uniq = [...new Map(report.map((r) => [key(r), r])).values()]
const byKind = {}
for (const r of uniq) byKind[r.kind] = (byKind[r.kind] ?? 0) + 1
console.log(JSON.stringify({ total: uniq.length, byKind }, null, 1))
const worst = {}
for (const r of uniq) { const k = `${r.vp} ${r.screen} ${r.state} ${r.kind}`; worst[k] = Math.max(worst[k] ?? 0, r.by ?? 0) }
console.log(Object.entries(worst).map(([k, v]) => `${v}\t${k}`).sort((a, b) => parseInt(b) - parseInt(a)).slice(0, Number(arg('--top', 60))).join('\n'))
if (JSONOUT) (await import('node:fs')).writeFileSync(JSONOUT, JSON.stringify(uniq, null, 1))
process.exitCode = uniq.length ? 1 : 0
