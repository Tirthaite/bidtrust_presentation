/** Minimal bridge so the HUD can start Judge Mode without prop drilling. */
type Starter = (opts?: { chapter?: number }) => void

export const judge: { start: Starter; active: boolean } = {
  start: () => {},
  active: false,
}
