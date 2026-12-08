/**
 * Safe area: the part of the viewport that is not covered by the fixed header
 * and the fixed bottom navigation.
 *
 * The bars' real rendered heights are measured and published as CSS variables,
 * so every layout rule uses the same numbers instead of hard-coded sizes:
 *
 *   --hud-h    measured height of the top bar
 *   --bot-h    measured height of the bottom navigation (incl. device inset)
 *   --app-h    layout viewport height in px
 *   --avail-h  height left for content between the two bars
 *
 * The bars are sized from --hud-base / --bot-base (not from the measured
 * values), so measuring cannot feed back into itself.
 */
import { useLayoutEffect } from 'react'

export interface SafeArea { top: number; bottom: number; height: number }

export function readSafeArea(): SafeArea {
  const top = document.querySelector('.hud-top')?.getBoundingClientRect().bottom ?? 0
  const botTop = document.querySelector('.hud-bottom')?.getBoundingClientRect().top ?? window.innerHeight
  return { top, bottom: botTop, height: Math.max(0, botTop - top) }
}

export function useSafeArea() {
  useLayoutEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const hud = document.querySelector('.hud-top')?.getBoundingClientRect().height ?? 0
      const bot = document.querySelector('.hud-bottom')?.getBoundingClientRect().height ?? 0
      const h = window.innerHeight
      const set = (k: string, v: string) => { if (root.style.getPropertyValue(k) !== v) root.style.setProperty(k, v) }
      set('--hud-h', `${hud}px`)
      set('--bot-h', `${bot}px`)
      set('--app-h', `${h}px`)
      set('--avail-h', `${Math.max(0, h - hud - bot)}px`)
    }
    apply()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(apply) : null
    document.querySelectorAll('.hud-top, .hud-bottom').forEach((el) => ro?.observe(el))
    window.addEventListener('resize', apply)
    window.addEventListener('orientationchange', apply)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', apply)
      window.removeEventListener('orientationchange', apply)
    }
  }, [])
}
