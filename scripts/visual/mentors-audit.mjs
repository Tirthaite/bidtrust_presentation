#!/usr/bin/env node
/**
 * Mentor deck audit (development only). Run after `npm run build`.
 *
 * Serves dist/ (with the same /mentors rewrite as vercel.json), then in headless Chromium:
 *   - layout pass (reduced motion, final states) at several viewports: labels inside the slide,
 *     labels not overlapping each other or the headline, illustration inside its viewBox,
 *     nothing under the progress rail
 *   - keyboard navigation (arrows, PageDown, Home/End, digits) and hash updates
 *   - fullscreen toggle (F) and the fullscreen button
 *   - animated pass with screenshots mid-entry and at rest
 *   - console errors, page errors and failed requests on /, /mentors and /mentors/
 *
 * Usage: node scripts/visual/mentors-audit.mjs [--shots dir] [--vp 1920x1080,1280x720] [--fsvp 1920x1080] [--fast]
 * Set PW_CORE / CHROME if Playwright is not at the default path. Exits non-zero on findings.
 */
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const require = createRequire((process.env.PW_CORE ?? '/root/.nvm/versions/node/v24.23.0/lib/node_modules/@playwright/mcp/node_modules') + '/')
const { chromium } = require('playwright-core')
const CHROME = process.env.CHROME ?? '/inner_container/opt/playwright/chromium_headless_shell-1232/chrome-headless-shell-linux64/chrome-headless-shell'
const ROOT = join(process.cwd(), 'dist')
const SHOTS = arg('--shots')
const FAST = process.argv.includes('--fast')
const VPS = arg('--vp', '1920x1080,1600x900,1440x900,1366x768,1280x720,1280x800,1024x768,390x844').split(',').map((s) => s.split('x').map(Number))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.json': 'application/json' }
if (SHOTS) mkdirSync(SHOTS, { recursive: true })

const server = createServer((req, res) => {
  let url = decodeURIComponent((req.url ?? '/').split('?')[0])
  if (url === '/mentors') url = '/mentors/index.html'
  let file = normalize(join(ROOT, url))
  if (!file.startsWith(ROOT)) return res.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) return res.writeHead(404).end('not found')
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file))
}).listen(0, '127.0.0.1')
await new Promise((r) => server.once('listening', r))
const BASE = `http://127.0.0.1:${server.address().port}`

const findings = []
const report = (where, msg) => { findings.push(`${where}: ${msg}`) }
const browser = await chromium.launch({ executablePath: CHROME })

async function open(path, vp, reduced) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, reducedMotion: reduced ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  // The main presentation logs "GSAP target not found" warnings in production already; they are not from this page.
  const known = (t) => path === '/' && /GSAP target .*not found/.test(t)
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !known(m.text())) report(`${path} ${vp.join('x')}`, `console.${m.type()}: ${m.text()}`) })
  page.on('pageerror', (e) => report(`${path} ${vp.join('x')}`, `page error: ${e.message}`))
  page.on('response', (r) => { if (r.status() >= 400) report(`${path} ${vp.join('x')}`, `HTTP ${r.status()} ${r.url()}`) })
  page.on('requestfailed', (r) => report(`${path} ${vp.join('x')}`, `request failed ${r.url()}`))
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.waitForSelector('.m-slide, .hud-top', { timeout: 10000 })
  return { ctx, page }
}

const probe = () => {
  const out = []
  const vw = innerWidth, vh = innerHeight
  const rail = document.querySelector('.m-rail')
  const railR = rail && getComputedStyle(rail).display !== 'none' ? rail.getBoundingClientRect() : null
  const slide = [...document.querySelectorAll('.m-slide')].find((s) => Math.abs(s.getBoundingClientRect().top) < 4)
  if (!slide) return { slug: null, out: ['no slide aligned to the viewport top (snap failed)'] }
  const sr = slide.getBoundingClientRect()
  const head = slide.querySelector('.m-head')?.getBoundingClientRect()
  const tags = [...slide.querySelectorAll('.m-tag')].filter((t) => getComputedStyle(t).display !== 'none').map((t) => ({ t, r: t.querySelector('.m-tag-in').getBoundingClientRect(), text: t.textContent.trim().slice(0, 40) }))
  for (const { r, text } of tags) {
    const pans = innerWidth <= 900
    if ((!pans && (r.left < sr.left - 1 || r.right > sr.right + 1)) || r.top < sr.top - 1 || r.bottom > sr.bottom + 1) out.push(`label "${text}" outside the slide`)
    if (head && r.left < head.right && r.right > head.left && r.top < head.bottom - 2 && r.bottom > head.top) out.push(`label "${text}" overlaps the headline`)
    if (railR && r.right > railR.left - 4 && r.top < railR.bottom && r.bottom > railR.top) out.push(`label "${text}" under the progress rail`)
    if (r.height < 9) out.push(`label "${text}" too small (${r.height.toFixed(1)}px)`)
  }
  for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
    const a = tags[i].r, b = tags[j].r
    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
    if (ox > 3 && oy > 3) out.push(`labels overlap: "${tags[i].text}" / "${tags[j].text}"`)
  }
  for (const svg of slide.querySelectorAll('svg.m-svg')) {
    const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number)
    // Bounds of visible drawn leaves, in viewBox units (clip paths, hidden tokens and packets excluded).
    const R = svg.getBoundingClientRect(), k = W / R.width
    const vis = (e) => { for (let a = e; a && a !== svg; a = a.parentElement) if (Number(getComputedStyle(a).opacity) < 0.05) return false; return true }
    const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
    for (const c of svg.querySelectorAll('.scene-root *')) {
      if (c.children.length || c.closest('.packet, clipPath, defs')) continue
      const r = c.getBoundingClientRect()
      if (r.width < 1 && r.height < 1) continue
      if (!vis(c)) continue
      box.x0 = Math.min(box.x0, (r.left - R.left) * k); box.x1 = Math.max(box.x1, (r.right - R.left) * k)
      box.y0 = Math.min(box.y0, (r.top - R.top) * k); box.y1 = Math.max(box.y1, (r.bottom - R.top) * k)
    }
    const b = { x: box.x0, y: box.y0, width: box.x1 - box.x0, height: box.y1 - box.y0 }
    if (b.x < -6 || b.y < -6 || b.x + b.width > W + 6 || b.y + b.height > H + 6) out.push(`illustration exceeds viewBox: ${[b.x, b.y, b.x + b.width, b.y + b.height].map((v) => v.toFixed(0)).join(',')} vs 0,0,${W},${H}`)
    const ar = svg.getBoundingClientRect()
    if (head && ar.top < head.bottom - 2) {
      // the frame may overlap the heading box only where the drawing is empty; check the drawn top
      const k = ar.height / H
      const top = ar.top + b.y * k
      if (top < head.bottom - 4 && ar.left + b.x * ((ar.width) / W) < head.right) out.push('illustration drawn under the headline')
    }
    if (railR && ar.left + (b.x + b.width) * (ar.width / W) > railR.left - 2) {
      // only a problem where the drawing reaches the rail's vertical band
      const k = ar.height / H
      if (ar.top + b.y * k < railR.bottom && ar.top + (b.y + b.height) * k > railR.top) out.push('illustration reaches under the progress rail')
    }
  }
  // Horizontal overflow: slides clip (overflow: hidden), so measure instead of trusting the viewport.
  if (slide.scrollWidth > slide.clientWidth + 1) out.push(`slide content is ${slide.scrollWidth - slide.clientWidth}px wider than the slide`)
  const limit = Math.min(vw, railR ? railR.left : vw) - 2
  for (const e of slide.querySelectorAll('.m-head *, .m-cta-row *')) {
    const r = e.getBoundingClientRect()
    if (!r.width) continue
    if (r.right > limit || r.left < 0) { out.push(`header/CTA element ${(e.className && typeof e.className === 'string' ? e.className : e.tagName).toString().slice(0, 30)} reaches ${Math.round(r.right)}px (limit ${Math.round(limit)})`); break }
  }
  const art = slide.querySelector('.m-art-box')?.getBoundingClientRect()
  if (head && art && art.top < head.bottom - 1) out.push('illustration frame starts above the end of the header')
  const cta = slide.querySelector('.m-cta')
  if (cta) { const r = cta.getBoundingClientRect(); if (r.bottom > vh - 4 || r.top < 0) out.push('Start Live Demo button not fully visible') }
  return { slug: slide.id, out, scrollW: document.documentElement.scrollWidth > vw + 1 }
}

const settle = (page, ms = 900) => page.waitForTimeout(ms)
const N = 6

// 1. Layout pass, final states.
for (const vp of VPS) {
  const { ctx, page } = await open('/mentors/', vp, true)
  for (let i = 0; i < N; i++) {
    if (i) { await page.keyboard.press('ArrowDown'); await settle(page, 500) }
    const r = await page.evaluate(probe)
    const where = `layout ${vp.join('x')} slide ${i + 1}`
    if (r.slug === null) report(where, r.out[0])
    else r.out.forEach((m) => report(`${where} #${r.slug}`, m))
    if (r.scrollW) report(where, 'page-level horizontal overflow')
    if (SHOTS && FAST) await page.screenshot({ path: join(SHOTS, `final-${vp.join('x')}-${i + 1}.jpg`), quality: 80 })
  }
  await ctx.close()
}

// 2. Keyboard navigation, hash and fullscreen (--fsvp sets the size, default 1280x720).
{
  const vp = arg('--fsvp', '1280x720').split('x').map(Number)
  const { ctx, page } = await open('/mentors', vp, false)
  const at = () => page.evaluate(() => ({ hash: location.hash, top: document.querySelector('.m-deck').scrollTop, h: innerHeight, on: document.querySelector('.m-rail-dot.on')?.textContent }))
  const expect = async (label, idx) => {
    await settle(page, 1300)
    const s = await at()
    const got = Math.round(s.top / s.h)
    if (got !== idx) report('keyboard', `${label}: expected slide ${idx + 1}, at ${got + 1}`)
  }
  await page.keyboard.press('ArrowDown'); await expect('ArrowDown', 1)
  await page.keyboard.press('ArrowRight'); await expect('ArrowRight', 2)
  await page.keyboard.press('PageDown'); await expect('PageDown', 3)
  await page.keyboard.press('ArrowUp'); await expect('ArrowUp', 2)
  await page.keyboard.press('ArrowLeft'); await expect('ArrowLeft', 1)
  await page.keyboard.press('End'); await expect('End', 5)
  await page.keyboard.press('Home'); await expect('Home', 0)
  await page.keyboard.press('5'); await expect('digit 5', 4)
  const h = (await at()).hash
  if (h !== '#authority') report('keyboard', `hash after digit 5 is ${h}`)
  // rapid presses should land on consecutive slides, not skip or stall
  await page.keyboard.press('Home'); await settle(page, 1200)
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await expect('two quick ArrowDowns', 2)
  // deep link
  await page.goto(BASE + '/mentors/#retrieval', { waitUntil: 'networkidle' }); await settle(page, 600)
  const dl = await at(); if (Math.round(dl.top / dl.h) !== 3) report('deep link', `#retrieval opened slide ${Math.round(dl.top / dl.h) + 1}`)
  // fullscreen
  await page.keyboard.press('f'); await settle(page, 600)
  let fs = await page.evaluate(() => !!document.fullscreenElement)
  if (!fs) report('fullscreen', 'F did not enter fullscreen')
  await page.keyboard.press('f'); await settle(page, 600)
  fs = await page.evaluate(() => !!document.fullscreenElement)
  if (fs) report('fullscreen', 'F did not exit fullscreen')
  await page.click('.m-bar .icon-btn'); await settle(page, 600)
  fs = await page.evaluate(() => !!document.fullscreenElement)
  if (!fs) report('fullscreen', 'button did not enter fullscreen')
  await page.keyboard.press('ArrowDown'); await expect('ArrowDown in fullscreen', 4)
  // Layout in fullscreen, every slide.
  await page.keyboard.press('Home'); await settle(page, 1400)
  for (let i = 0; i < N; i++) {
    if (i) { await page.keyboard.press('ArrowDown'); await settle(page, 1400) }
    await settle(page, 9000)
    const r = await page.evaluate(probe)
    r.out.forEach((m) => report(`fullscreen slide ${i + 1}`, m))
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `fullscreen-${i + 1}.jpg`), quality: 78 })
  }
  await ctx.close()
}

// 3. Animated pass with screenshots.
if (!FAST) {
  for (const vp of [[1920, 1080], [1280, 720]]) {
    const { ctx, page } = await open('/mentors/', vp, false)
    for (let i = 0; i < N; i++) {
      if (i) await page.keyboard.press('ArrowDown')
      await settle(page, 1700)
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `anim-${vp.join('x')}-${i + 1}-mid.jpg`), quality: 78 })
      await settle(page, 9000)
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `anim-${vp.join('x')}-${i + 1}-rest.jpg`), quality: 82 })
      const r = await page.evaluate(probe)
      r.out.forEach((m) => report(`animated ${vp.join('x')} slide ${i + 1}`, m))
    }
    await ctx.close()
  }
}

// 4. Main presentation still loads, and its nav links to the mentor page.
{
  const { ctx, page } = await open('/', [1440, 900], false)
  await settle(page, 1200)
  const link = await page.evaluate(() => { const a = [...document.querySelectorAll('a')].find((x) => /For Mentors/i.test(x.textContent)); return a ? a.href : null })
  if (!link) report('main', 'no "For Mentors" link in the navigation')
  else {
    await page.goto(link, { waitUntil: 'networkidle' })
    if (!(await page.$('.m-slide'))) report('main', `For Mentors link (${link}) did not open the mentor deck`)
  }
  if (SHOTS) { await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await settle(page, 1500); await page.screenshot({ path: join(SHOTS, 'main-hud.jpg'), quality: 80 }) }
  await ctx.close()
}

await browser.close()
server.close()
if (findings.length) {
  console.log(`${findings.length} finding(s):`)
  for (const f of [...new Set(findings)]) console.log('  - ' + f)
  process.exit(1)
}
console.log('Mentor deck audit: no findings.')
