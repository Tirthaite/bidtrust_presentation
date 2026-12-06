import type { gsap } from 'gsap'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export type Layout = 'pending' | 'horizontal' | 'vertical' | 'static'
export type ViewMode = 'business' | 'engineering'

export interface InspectorContent {
  kicker: string
  title: string
  tone?: string
  body?: string
  /** Optional engineering-view body; falls back to body. */
  engineering?: string
  rows?: [string, string][]
  list?: string[]
  evidenceIds?: string[]
  note?: string
}

interface DemoState {
  approved: boolean
  clarification: '4 sq mm' | '6 sq mm' | null
  selectedSupplier: string | null
  replayKey: number
}

interface Store {
  layout: Layout
  setLayout: (l: Layout) => void
  containerTween: { current: ReturnType<typeof gsap.to> | null }
  layoutVersion: number
  bumpLayout: () => void
  mode: ViewMode
  setMode: (m: ViewMode) => void
  presenter: boolean
  setPresenter: (v: boolean) => void
  drawer: { open: boolean; focus?: string }
  openDrawer: (focus?: string) => void
  closeDrawer: () => void
  inspector: InspectorContent | null
  inspect: (c: InspectorContent | null) => void
  active: number
  setActive: (i: number) => void
  demo: DemoState
  setDemo: (p: Partial<DemoState>) => void
  resetDemo: () => void
  reducedMotion: boolean
}

const Ctx = createContext<Store | null>(null)

const initialDemo: DemoState = { approved: false, clarification: null, selectedSupplier: null, replayKey: 0 }

export function StoreProvider({ children }: { children: ReactNode }) {
  const [layout, setLayout] = useState<Layout>('pending')
  const [layoutVersion, setLayoutVersion] = useState(0)
  const containerTween = useRef<ReturnType<typeof gsap.to> | null>(null)
  const [mode, setMode] = useState<ViewMode>('business')
  const [presenter, setPresenter] = useState(false)
  const [drawer, setDrawer] = useState<{ open: boolean; focus?: string }>({ open: false })
  const [inspector, inspect] = useState<InspectorContent | null>(null)
  const [active, setActive] = useState(0)
  const [demo, setDemoState] = useState<DemoState>(initialDemo)
  const [reducedMotion, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fn = () => setReduced(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  const bumpLayout = useCallback(() => setLayoutVersion((v) => v + 1), [])
  const openDrawer = useCallback((focus?: string) => { inspect(null); setDrawer({ open: true, focus }) }, [])
  const closeDrawer = useCallback(() => setDrawer({ open: false }), [])
  const setDemo = useCallback((p: Partial<DemoState>) => setDemoState((s) => ({ ...s, ...p })), [])
  const resetDemo = useCallback(() => setDemoState((s) => ({ ...initialDemo, replayKey: s.replayKey + 1 })), [])

  const value = useMemo<Store>(
    () => ({ layout, setLayout, containerTween, layoutVersion, bumpLayout, mode, setMode, presenter, setPresenter, drawer, openDrawer, closeDrawer, inspector, inspect, active, setActive, demo, setDemo, resetDemo, reducedMotion }),
    [layout, layoutVersion, bumpLayout, mode, presenter, drawer, openDrawer, closeDrawer, inspector, active, demo, setDemo, resetDemo, reducedMotion],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}
