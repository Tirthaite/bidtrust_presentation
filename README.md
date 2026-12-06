# BidTrust AI: Interactive Presentation

A standalone, scroll-driven presentation of BidTrust AI for the Infer-a-Thon Track 01 submission. It is separate from the procurement application. It has no backend and makes no live inference or API calls.

## Run

```bash
npm install
npm run dev        # local development
npm run build      # static build in dist/
npm run preview    # serve the build locally
```

`dist/` is a static site with relative asset paths. You can host it on any static host (Vercel, Netlify, GitHub Pages, S3) or in a sub-folder.

## Structure

```
src/
  data/                 All content, figures and fixtures. Edit these, not the components.
    research.ts         CAG and Deloitte findings (Chapter 02)
    benchmarks.ts       Prototype metrics, with value, denominator, category, limitations
    models.ts           Model responsibilities + the eight-layer stack (Chapter 05)
    agents.ts           Agents, supervisor, departmental stations, simulator task graph
    demo.ts             Input fixtures (Ch 01/04) and the Narmada/Konkan/Deccan scenario (Ch 06)
    business.ts         Calculator defaults and formula, customers, revenue, submission alignment
    submission.ts       Final submission links (leave url undefined until real)
    chapters.ts         Chapter titles, HUD state text, presenter notes
    index.ts            Combines every evidence record for the evidence drawer
    types.ts            Evidence metadata types and labels
  iso/iso.tsx           Isometric SVG primitives (Box, Cylinder, Sheet, Engine, Gate, ...)
  components/           Screen (scroll timeline wrapper), HUD, drawer, inspector, JSON viewer
  chapters/             Ch01Intro … Ch07Impact
  state/                Shared UI state and navigation
  styles/               base.css (tokens, HUD, layout, print) and chapters.css
```

## Updating figures after verification

Every number on screen comes from a record in `src/data/`. Each record has:

- `sourceTitle`, `sourceUrl` (optional), `category`, `verification`, `limitations`, `lastUpdated` (optional)

To mark a figure as verified:

1. Correct the value and denominator if they changed.
2. Set `verification: 'verified'`.
3. Add `sourceUrl` only after you have checked the link. No link is rendered while it is unset.
4. Add `lastUpdated`.

To replace an illustrative input with a recorded output, edit `preview` and `extracted` in `demo.ts` and change its `meta.category` to `'reported_prototype'`.

Submission links appear automatically once `url` is set in `submission.ts`.

## How the scrolling works

- **Desktop (≥1024 × 620):** vertical scrolling drives a pinned horizontal track via GSAP ScrollTrigger. Each `Screen` owns a timeline scrubbed by the container scroll. `hold` keeps a stage still while its sequence plays. Animations are written as `from` tweens, so the DOM's natural state is the finished state.
- **Smaller screens:** vertical storytelling. Each screen's timeline plays once when it enters view.
- **Reduced motion:** static layout with every timeline at its final state and no ambient motion.
- **Print:** HUD hidden, one screen per page, timelines jumped to their final state.

## Controls

| Key | Action |
| --- | --- |
| ← / → | Previous / next chapter |
| 1–7 | Jump to chapter |
| P | Presenter mode (notes, timer) |
| F | Fullscreen |
| E | Research & evidence drawer |
| M | Business / Engineering explanation mode |
| Esc | Close drawer or inspector |

Deep links: `#intro`, `#problem`, `#agents`, `#multimodal`, `#retrieval`, `#demo`, `#impact`.

## Data integrity notes

- All supplied figures are marked *pending reconciliation* until checked against the original artifacts.
- Metrics are reported separately and never combined into one accuracy figure.
- The Chapter 06 approval and purchase order are client-side only. They do not make purchases or payments, send messages, call suppliers, or connect to the BidTrust backend.
- The calculator shows illustrative projections, not verified ROI.
