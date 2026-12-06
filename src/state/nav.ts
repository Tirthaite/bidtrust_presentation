import { chapters } from '../data/chapters'

/**
 * Navigation singleton. The Story component registers the real implementation
 * once the scroll layout is ready; HUD, keyboard and presenter mode call it.
 */
export const nav = {
  goTo: (_i: number, _instant?: boolean) => {},
  next: () => {},
  prev: () => {},
  replay: () => {},
}

export const slugToIndex = (slug: string) => chapters.findIndex((c) => c.slug === slug)
