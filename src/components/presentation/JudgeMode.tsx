/**
 * Cinematic Judge Mode.
 *
 * The narration audio is the presentation clock. Each animation frame derives
 * the whole presentation state from the clock: scroll position (which scrubs
 * the existing chapter timelines), spotlight and camera framing, virtual
 * cursor target, captions and one-shot clicks. Pausing the audio therefore
 * pauses everything; seeking reconstructs the state for the new time.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Play, Pause, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX, Captions, Maximize, X, Hand, Clock3, MousePointer2 } from 'lucide-react'
import { useStore } from '../../state/store'
import { judge } from '../../state/judge'
import { chapters } from '../../data/chapters'
import { toggleFullscreen } from '../Hud'
import { timeline, totalDuration, locate, sentenceAt, cueState, captionAt, chapterStart, setRealDuration, type TSeg } from './timeline'
import { focusOn, clearFocus, freezeCameras, unfreezeCameras, scrollFor } from './camera'
import { WelcomeArt } from './WelcomeArt'
import { revealInView } from '../../layout/reveal'

type Status = 'off' | 'playing' | 'paused' | 'manual' | 'ended'

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const
const SPEED_KEY = 'bt-judge-speed'
const readSpeed = (): number => {
  try {
    const v = Number(localStorage.getItem(SPEED_KEY))
    return (SPEEDS as readonly number[]).includes(v) ? v : 1
  } catch { return 1 }
}
const fmtSpeed = (v: number) => `${v}×`

/** Ambient loops (CSS keyframes and SMIL packets) follow the playback rate; other animations are untouched. */
function applyAmbientRate(r: number) {
  if (typeof CSSAnimation !== 'undefined') {
    for (const a of document.getAnimations()) {
      if (a instanceof CSSAnimation && a.playbackRate !== r) a.updatePlaybackRate(r)
    }
  }
}
function stepSmil(dt: number, r: number) {
  if (r === 1) return
  document.querySelectorAll<SVGSVGElement>('svg.iso-svg:not(.is-offscreen)').forEach((svg) => {
    try { svg.setCurrentTime(Math.max(0, svg.getCurrentTime() + dt * (r - 1))) } catch { /* detached */ }
  })
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function JudgeMode() {
  const store = useStore()
  const storeRef = useRef(store)
  storeRef.current = store
  const [status, setStatus] = useState<Status>('off')
  const [welcome, setWelcome] = useState(() => {
    try { return !sessionStorage.getItem('bt-welcome') && !matchMedia('print').matches } catch { return true }
  })
  const [ui, setUi] = useState({ t: 0, caption: '', chapter: 0 })
  const [captions, setCaptions] = useState(true)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.9)
  const [speed, setSpeedState] = useState<number>(readSpeed)
  // Single source of truth for the playback rate, read by the frame loop and the audio element.
  const rate = useRef<number>(speed)

  const audio = useRef<HTMLAudioElement | null>(null)
  const st = useRef({ status: 'off' as Status, seg: -1, virtual: false, vLocal: 0, last: 0, focus: undefined as string | null | undefined, cursor: undefined as string | null | undefined, fired: new Set<string>(), uiAt: 0, animAt: 0, animRate: 1 })
  const cursorEl = useRef<HTMLDivElement>(null)
  const cur = useRef({ x: -100, y: -100, fromX: 0, fromY: 0, k: 1, visible: false, pendingClick: null as null | { id: string; wait: number } })

  const setS = (s: Status) => { st.current.status = s; judge.active = s === 'playing' || s === 'paused'; setStatus(s) }

  /* ── Clock ─────────────────────────────────────────────────────── */

  const now = useCallback(() => {
    const s = st.current
    if (s.seg < 0) return 0
    const seg = timeline[s.seg]
    const local = s.virtual ? s.vLocal : (audio.current?.currentTime ?? 0)
    return seg.start + Math.min(local, seg.dur)
  }, [])

  const loadSeg = useCallback((i: number, local: number, play: boolean) => {
    const s = st.current
    const a = audio.current!
    const seg = timeline[i]
    s.seg = i
    s.vLocal = local
    if (!a.src.endsWith(seg.src)) {
      a.src = seg.src
      a.load()
    }
    const apply = () => {
      a.defaultPlaybackRate = rate.current
      a.playbackRate = rate.current
      try { a.currentTime = local } catch { /* metadata not ready */ }
      s.virtual = false
      if (!play) return
      // If the host cannot seek inside the file (no range support), keep the
      // visuals on the virtual clock for the rest of this segment.
      a.addEventListener('playing', () => {
        if (local > 0.75 && Math.abs(a.currentTime - local) > 0.75) { a.pause(); s.vLocal = local; s.virtual = true }
      }, { once: true })
      a.play().catch(() => { s.vLocal = local; s.virtual = true })
    }
    if (a.readyState >= 1) apply()
    else a.addEventListener('loadedmetadata', apply, { once: true })
  }, [])

  const seek = useCallback((t: number, play = st.current.status === 'playing') => {
    const { seg, local } = locate(t)
    const s = st.current
    // Reconstruct one-shot cues: everything before t counts as done, except
    // the simulated approval, which is reset if we seek before it.
    s.fired.clear()
    let approvalBefore = false
    for (const g of timeline) {
      g.cues.forEach((c, ci) => {
        const ct = g.start + g.sStart[c.s]
        if (ct >= t - 0.05) return
        if (c.cursor === 'ch6-approve-btn') approvalBefore = true
        // cues earlier in the *current* segment re-fire so its state is rebuilt
        if (g.index !== seg.index) s.fired.add(`${g.index}:${ci}`)
      })
    }
    if (!approvalBefore && storeRef.current.demo.approved) storeRef.current.resetDemo()
    storeRef.current.inspect(null)
    clearFocus()
    s.focus = null
    s.cursor = undefined
    cur.current.pendingClick = null
    loadSeg(seg.index, local, play)
  }, [loadSeg])

  const setSpeed = useCallback((v: number) => {
    if (!(SPEEDS as readonly number[]).includes(v)) return
    rate.current = v
    setSpeedState(v)
    try { localStorage.setItem(SPEED_KEY, String(v)) } catch { /* private mode */ }
    const a = audio.current
    if (a) { a.defaultPlaybackRate = v; a.playbackRate = v } // keeps position; no reload
    document.documentElement.style.setProperty('--judge-rate', String(v))
  }, [])

  /* ── Start / stop ──────────────────────────────────────────────── */

  const start = useCallback((opts?: { chapter?: number }) => {
    try { sessionStorage.setItem('bt-welcome', '1') } catch { /* ignore */ }
    setWelcome(false)
    const t0 = opts?.chapter !== undefined ? chapterStart(opts.chapter) : 0
    if (t0 === 0) { storeRef.current.resetDemo(); storeRef.current.inspect(null); storeRef.current.closeDrawer() }
    st.current.last = performance.now()
    setS('playing')
    seek(t0, true)
  }, [seek])

  const pause = useCallback((manual = false) => {
    audio.current?.pause()
    freezeCameras()
    setS(manual ? 'manual' : 'paused')
  }, [])

  const resume = useCallback(() => {
    unfreezeCameras()
    st.current.last = performance.now()
    setS('playing')
    seek(now(), true)
  }, [seek, now])

  const exit = useCallback(() => {
    audio.current?.pause()
    unfreezeCameras()
    clearFocus()
    cur.current.visible = false
    applyAmbientRate(1)
    st.current.animRate = 1
    setS('off')
  }, [])

  useEffect(() => { judge.start = start }, [start])
  useEffect(() => {
    document.documentElement.style.setProperty('--judge-rate', String(rate.current))
    return () => { document.documentElement.style.removeProperty('--judge-rate') }
  }, [])

  /* ── Audio element ─────────────────────────────────────────────── */

  useEffect(() => {
    const a = new Audio()
    a.preload = 'auto'
    a.defaultPlaybackRate = rate.current
    a.playbackRate = rate.current
    a.preservesPitch = true
    audio.current = a
    const onEnded = () => {
      const s = st.current
      if (s.status !== 'playing') return
      if (s.seg + 1 < timeline.length) loadSeg(s.seg + 1, 0, true)
      else { setS('ended'); clearFocus(); cur.current.visible = false }
    }
    const onMeta = () => { if (st.current.seg >= 0) setRealDuration(st.current.seg, a.duration) }
    const onError = () => { st.current.virtual = true }
    a.addEventListener('ended', onEnded)
    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('error', onError)
    return () => { a.pause(); a.removeEventListener('ended', onEnded); a.removeEventListener('loadedmetadata', onMeta); a.removeEventListener('error', onError) }
  }, [loadSeg])

  useEffect(() => { if (audio.current) { audio.current.muted = muted; audio.current.volume = volume } }, [muted, volume])

  /* ── Frame loop: derive presentation state from the clock ──────── */

  useEffect(() => {
    let raf = 0
    const tick = (ts: number) => {
      raf = requestAnimationFrame(tick)
      const s = st.current
      if (s.status === 'off' || s.seg < 0) return
      const dt = Math.min(0.1, (ts - s.last) / 1000)
      s.last = ts
      const seg: TSeg = timeline[s.seg]
      const playing = s.status === 'playing'
      if (playing && s.virtual) {
        s.vLocal += dt * rate.current
        if (s.vLocal >= seg.dur) {
          if (s.seg + 1 < timeline.length) { loadSeg(s.seg + 1, 0, true); return }
          setS('ended'); clearFocus(); cur.current.visible = false; return
        }
      }
      const local = s.virtual ? s.vLocal : (audio.current?.currentTime ?? 0)
      const sIdx = sentenceAt(seg, local)
      const { layout, containerTween, reducedMotion } = storeRef.current

      if (playing || s.status === 'paused') {
        // 1. scroll drives the chapter timelines
        const screen = document.querySelector<HTMLElement>(`.screen.${seg.screen}`)
        if (screen) {
          const p = seg.scroll[0] + (seg.scroll[1] - seg.scroll[0]) * Math.min(1, local / (seg.dur * 0.85))
          const y = scrollFor(screen, p, { layout, st: containerTween.current?.scrollTrigger, track: document.querySelector('.track') })
          if (Math.abs(window.scrollY - y) > 0.5) window.scrollTo(0, y)
        }
        // 2. spotlight + camera
        const f = cueState(seg, sIdx, 'focus') ?? null
        if (f !== s.focus) {
          s.focus = f
          if (f) focusOn(f, layout === 'horizontal' && !reducedMotion)
          else clearFocus()
        }
        // 3. cursor target and one-shot actions
        const c = cueState(seg, sIdx, 'cursor') ?? null
        if (c !== s.cursor) {
          s.cursor = c
          const k = cur.current
          k.fromX = k.x; k.fromY = k.y; k.k = k.visible ? 0 : 1
          k.visible = !!c
          // Expanded or lower-down content is scrolled into its region before it is explained.
          if (c) revealInView(document.querySelector(`[data-cue="${c}"]`))
        }
        seg.cues.forEach((cue, ci) => {
          const key = `${seg.index}:${ci}`
          if (!playing || cue.s > sIdx || s.fired.has(key)) return
          s.fired.add(key)
          if (cue.close) storeRef.current.inspect(null)
          if (cue.click && cue.cursor) {
            if (cue.s < sIdx) {
              // Rebuilding state after a seek: apply the click directly, without the cursor.
              const t = document.querySelector(`[data-cue="${cue.cursor}"]`)
              if (t instanceof HTMLElement) t.click()
              else t?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
            } else cur.current.pendingClick = { id: cue.cursor, wait: 1100 }
          }
        })
      }

      // 4. cursor motion: curved, eased; advances only while playing
      const k = cur.current
      const el = cursorEl.current
      if (el) {
        const target = s.cursor ? document.querySelector(`[data-cue="${s.cursor}"]`) : null
        if (target && k.visible) {
          const r = target.getBoundingClientRect()
          const tx = r.left + r.width / 2, ty = r.top + r.height / 2
          if (playing) k.k = Math.min(1, k.k + (dt * rate.current) / 0.95)
          if (playing && k.pendingClick) k.pendingClick.wait -= dt * 1000 * rate.current
          const e = ease(k.k)
          const mx = (k.fromX + tx) / 2 - (ty - k.fromY) * 0.18
          const my = (k.fromY + ty) / 2 + (tx - k.fromX) * 0.18
          k.x = (1 - e) * (1 - e) * k.fromX + 2 * (1 - e) * e * mx + e * e * tx
          k.y = (1 - e) * (1 - e) * k.fromY + 2 * (1 - e) * e * my + e * e * ty
          if (k.k >= 1) { k.fromX = k.x; k.fromY = k.y }
          el.style.transform = `translate(${k.x}px, ${k.y}px)`
          el.classList.add('on')
          if (playing && k.pendingClick && k.pendingClick.id === s.cursor && k.k >= 1 && k.pendingClick.wait <= 0) {
            k.pendingClick = null
            el.classList.remove('click'); void el.offsetWidth; el.classList.add('click')
            if (target instanceof HTMLElement) target.click()
            else target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
          }
        } else el.classList.remove('on')
      }

      // 5. ambient loops follow the rate while playing, and return to 1× otherwise
      const ambient = playing ? rate.current : 1
      if (playing) stepSmil(dt, ambient)
      if (ts - s.animAt > 250 || s.animRate !== ambient) {
        s.animAt = ts
        s.animRate = ambient
        applyAmbientRate(ambient)
      }

      // 6. UI at ~8 Hz
      if (ts - s.uiAt > 120) {
        s.uiAt = ts
        setUi({ t: seg.start + Math.min(local, seg.dur), caption: captionAt(seg, local), chapter: seg.chapter })
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [loadSeg])

  /* ── Manual takeover ───────────────────────────────────────────── */

  useEffect(() => {
    const take = (e: Event) => {
      if (!e.isTrusted || st.current.status !== 'playing') return
      const t = e.target as Element | null
      if (t && t.closest?.('.judge-ui')) return
      if (e instanceof KeyboardEvent) {
        if (e.key === ' ' || e.key === 'Escape') return
      }
      pause(true)
      clearFocus()
      cur.current.visible = false
    }
    const key = (e: KeyboardEvent) => {
      const s = st.current.status
      if (s === 'off' || s === 'ended') return
      if ((e.target as Element)?.closest?.('input, textarea, select')) return
      if (e.key === ' ') { e.preventDefault(); if (s === 'playing') pause(); else resume() }
      else if (e.key === 'Escape') exit()
    }
    const opts = { passive: true, capture: true } as const
    window.addEventListener('wheel', take, opts)
    window.addEventListener('touchstart', take, opts)
    window.addEventListener('pointerdown', take, opts)
    window.addEventListener('keydown', take, { capture: true })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('wheel', take, opts)
      window.removeEventListener('touchstart', take, opts)
      window.removeEventListener('pointerdown', take, opts)
      window.removeEventListener('keydown', take, { capture: true })
      window.removeEventListener('keydown', key)
    }
  }, [pause, resume, exit])

  /* ── UI ────────────────────────────────────────────────────────── */

  const total = totalDuration()
  const on = status !== 'off'
  const chapterNav = (d: number) => {
    const c = Math.max(0, Math.min(chapters.length - 1, ui.chapter + d))
    if (st.current.status === 'manual' || st.current.status === 'paused') { unfreezeCameras(); setS('playing') }
    seek(chapterStart(c), true)
  }

  return (
    <>
      <div ref={cursorEl} className="judge-cursor" aria-hidden>
        <svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2 L3 24 L9 18.5 L13 27.5 L17 25.8 L13 17 L21 17 Z" fill="#fff" stroke="#202536" strokeWidth="2.2" strokeLinejoin="round" /></svg>
        <span className="judge-ripple" />
      </div>

      {welcome && status === 'off' && (
        <div className="judge-ui welcome-wrap" role="dialog" aria-modal="true" aria-labelledby="welcome-h">
          <div className="welcome nb">
            <div className="welcome-art"><WelcomeArt /></div>
            <div className="welcome-body">
              <div className="kicker"><span className="kicker-n">BT</span><span>Infer-a-Thon · Track 01</span></div>
              <h2 id="welcome-h">Welcome, Judge.</h2>
              <p>Experience BidTrust AI through a guided walkthrough of our business solution, Superlinked intelligence and autonomous procurement architecture.</p>
              <ul className="welcome-facts">
                <li><Clock3 size={15} /> About {Math.round(total / 60)} minutes, seven chapters</li>
                <li><MousePointer2 size={15} /> Narrated, with captions and an on-screen guide cursor</li>
                <li><Hand size={15} /> Scroll or click at any time to take over</li>
              </ul>
              <div className="welcome-actions">
                <button type="button" className="btn primary nb-btn" onClick={() => start()} autoFocus><Play size={16} /> Start Judge Mode</button>
                <button type="button" className="btn nb-btn ghost-btn" onClick={() => { setWelcome(false); try { sessionStorage.setItem('bt-welcome', '1') } catch { /* ignore */ } }}>Explore manually</button>
              </div>
              <p className="tiny muted">Audio starts only after you press Start. No microphone access is requested.</p>
            </div>
          </div>
        </div>
      )}

      {on && captions && ui.caption && status !== 'ended' && status !== 'manual' && (
        <div className="judge-caption" aria-live="off"><span>{ui.caption}</span></div>
      )}

      {status === 'manual' && (
        <div className="judge-ui judge-resume nb">
          <span>Exploring manually</span>
          <button type="button" className="btn primary nb-btn" onClick={resume}><Play size={14} /> Resume Judge Mode</button>
          <button type="button" className="icon-btn" onClick={exit} aria-label="Exit Judge Mode"><X size={16} /></button>
        </div>
      )}

      {on && status !== 'manual' && (
        <div className="judge-ui judge-bar nb" role="region" aria-label="Judge Mode player">
          <button type="button" className="jb-btn primary" onClick={() => (status === 'playing' ? pause() : status === 'ended' ? start() : resume())} aria-label={status === 'playing' ? 'Pause' : 'Play'}>
            {status === 'playing' ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <label className="jb-speed" title="Playback speed">
            <span className="sr-only">Playback speed</span>
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Playback speed">
              {SPEEDS.map((v) => <option key={v} value={v}>{fmtSpeed(v)}</option>)}
            </select>
          </label>
          <button type="button" className="jb-btn" onClick={() => start()} aria-label="Restart" title="Restart"><RotateCcw size={15} /></button>
          <button type="button" className="jb-btn" onClick={() => chapterNav(-1)} aria-label="Previous chapter" title="Previous chapter"><SkipBack size={15} /></button>
          <button type="button" className="jb-btn" onClick={() => chapterNav(1)} aria-label="Next chapter" title="Next chapter"><SkipForward size={15} /></button>
          <div className="jb-chapter mono"><b>{chapters[ui.chapter].number}</b> {chapters[ui.chapter].short}</div>
          <div className="jb-track" style={{ '--p': ui.t / total } as CSSProperties}>
            {chapters.map((_, i) => i > 0 && <i key={i} className="jb-tick" style={{ left: `${(chapterStart(i) / total) * 100}%` }} />)}
            <input type="range" min={0} max={total} step={0.1} value={ui.t} aria-label="Timeline" onChange={(e) => { const v = Number(e.target.value); setUi((u) => ({ ...u, t: v })); seek(v) }} />
          </div>
          <span className="jb-time mono">{fmt(ui.t)} / {fmt(total)}</span>
          <button type="button" className="jb-btn" onClick={() => setMuted(!muted)} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button>
          <input className="jb-vol" type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume} aria-label="Volume" onChange={(e) => { setVolume(Number(e.target.value)); setMuted(false) }} />
          <button type="button" className={`jb-btn ${captions ? 'on' : ''}`} onClick={() => setCaptions(!captions)} aria-label="Captions" aria-pressed={captions}><Captions size={16} /></button>
          <button type="button" className="jb-btn" onClick={toggleFullscreen} aria-label="Fullscreen"><Maximize size={15} /></button>
          <button type="button" className="jb-btn" onClick={exit} aria-label="Exit Judge Mode" title="Exit Judge Mode"><X size={16} /></button>
        </div>
      )}
    </>
  )
}
