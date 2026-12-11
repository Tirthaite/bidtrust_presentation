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
    narration.ts        Judge Mode narration script and cue timeline (figures from the files above)
    narration-manifest.json  Generated: per-segment audio durations
  components/
    isometric/          Illustration system (see below)
    presentation/       Judge Mode: player, audio clock, camera/spotlight, cursor, welcome modal
    Screen, Hud, Overlays, JsonView, ui
public/narration/       Generated narration MP3s (Deepgram Aura, build-time)
scripts/
  narration/generate.mjs   Generates narration audio (dev only)
  research/tavily.mjs      Visual research search helper (dev only)
  visual/serve.mjs         Static server for dist/ (dev only)
docs/                   VISUAL_RESEARCH.md, VISUAL_AUDIT.md and their screenshots
  chapters/             Ch01Intro … Ch07Impact
  state/                Shared UI state and navigation
  styles/               base.css (tokens, HUD, layout, print) and chapters.css
```

## Layout architecture

The desktop stage is exactly one viewport tall and its padding is the measured space between the header and the bottom nav. `src/layout/safeArea.ts` measures the bars and publishes `--hud-h`, `--bot-h`, `--app-h` and `--avail-h`; use these instead of hard-coded sizes. Columns that hold text or cards are scroll regions bounded by that box (see "Scroll regions" in `src/styles/base.css`). To add a screen, place its columns directly inside one of the existing grid classes (`two-col`, `three`, `two-equal`, `sim-layout`, ...) and they scroll correctly. Illustrations grow their viewBox to fit what is drawn (`IsoScene`, `FitSvg`). Content that appears on demand should call `useRevealOnOpen` / `revealInView` from `src/layout/reveal.ts`.

Check layout after changes: `npm run build`, then `node scripts/visual/layout-audit.mjs` (set `PW_CORE` and `CHROME` if Playwright is not at the default path). It prints findings and exits non-zero if there are any; zero findings means nothing is hidden, clipped or covered at any tested size.

Check animation visibility after changes: `node scripts/visual/visibility-audit.mjs` (add `--url https://...` to audit a deployment). It checks every illustrated component at several timeline positions, after reverse scrolling, on direct chapter links and in Judge Mode (spotlight, pause, speed change, exit), and exits non-zero if anything is faded, greyed or left in a stale state. Illustrated components animate with motion only. See the rule on `Screen` in `src/components/Screen.tsx`.

## Isometric illustration system

`src/components/isometric/` holds every illustration. One world-to-screen projection (`geometry.ts`, 30° axes, light from the upper left) is shared by:

- `primitives.tsx`: `Prism`, `RoundBlock` (rounded silhouette), `Plate`, `Cyl`, flat `Shadow`, `GroundGrid` (one SVG pattern), `Footprint`, `FaceText`, `IsoDefs`
- `connectors.tsx`: `Flow` (states: idle, active, done, blocked, conditional, feedback, reused), `Token` information symbols, `Packet`, `Port`
- `annotations.tsx`: neo-brutalist `Pill`, `Badge`, `Note`, and `layoutLabels` collision avoidance
- `documents.tsx`, `devices.tsx`, `infrastructure.tsx`, `stations.tsx`: PDF quotation, spreadsheet, tender binder, scanner, purchase order, policy, phone, voice unit, Superlinked SIE engine (with states and an exploded view), model modules, catalogue, semantic engine, reranker, role workstations, supervisor tower, compliance gate, approval console
- `Scene.tsx`: `IsoScene`, the SVG wrapper and Judge Mode camera target. It pauses SMIL and CSS animations off-screen.

Stroke weights are 2 px for outlines and 1.25 px for inner edges. Colours come from the brand palette in `geometry.ts`.

## Judge Mode

A welcome modal offers **Start Judge Mode** or **Explore manually**. Audio never starts before the visitor presses Start. The HUD **Judge Mode** button (or `J`) starts from the current chapter.

- The narration audio is the clock. Each frame derives the scroll position (which scrubs the existing chapter timelines), spotlight and camera framing, cursor target, captions and one-shot clicks from the playback position. Pausing pauses everything, and seeking rebuilds the state (for example, seeking before the approval resets the simulated PO).
- The virtual cursor triggers existing handlers only (inspectors, layer explorer, playground, clarification, simulated approval).
- Scrolling, touching, clicking or pressing a key hands control to the visitor. The player then shows **Resume Judge Mode**.
- Player controls: play/pause (Space), restart, previous/next chapter, seekable timeline, volume, mute, captions, fullscreen, exit (Esc).

### Regenerating narration

Narration audio is generated once at development time, never in the browser:

```bash
export DEEPGRAM_API_KEY=...            # never commit this
export DEEPGRAM_TTS_MODEL=aura-2-thalia-en
node --experimental-strip-types scripts/narration/generate.mjs
```

The script calls Deepgram only for segments whose text or voice changed. It writes `public/narration/*.mp3` and `src/data/narration-manifest.json`. Edit `src/data/narration.ts` to change the script or cues.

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
| Esc | Close drawer or inspector; exit Judge Mode |
| J | Start Judge Mode from the current chapter |
| Space | Play / pause Judge Mode |

Deep links: `#intro`, `#problem`, `#agents`, `#multimodal`, `#retrieval`, `#demo`, `#impact`.

## Mentor presentation (`/mentors`)

A separate page for the Infer-a-Thon final round: a 2–3 minute visual companion for a live speaker, followed by the live demo. It is a second Vite entry (`mentors/index.html`, source in `src/mentors/`) and shares the tokens, fonts and isometric system with the main deck without changing it. The HUD has a **For Mentors** link; `vercel.json` rewrites `/mentors` to the page (`/mentors/` works on any static host).

- Six full-screen sections with vertical scroll snapping: the contradiction, today's workflow, BidTrust AI, the retrieval journey, the three layers of authority, and the live-demo hand-off.
- Each section owns a GSAP timeline that plays when it enters and resets when it leaves, so going back replays it. Reduced motion shows every final state with no ambient motion.
- Labels are HTML positioned in viewBox units over a fixed-ratio SVG (`src/mentors/Art.tsx`). New illustration objects (people, clocks, factories, servers, modules, gates) live in `src/mentors/art/kit.tsx` and are built only from the shared primitives.
- Background system: `src/mentors/art/ambience.tsx` holds reusable ambient layers (grid, guide paths with comets, particles, orbits, wireframes, network, circuit, scan beam, spotlights, pulses, locks) and one preset per slide in `PRESETS`. Static parts are drawn once; only small HTML elements animate, with transform, opacity or offset-distance, so slides stay near 60 fps. `art/deco.tsx` holds per-scene decoration (glows, blueprint outlines, marks, rings, trails, chips, stamps, rulers).
- **Start Live Demo** uses the `app` URL in `src/data/submission.ts`, or `VITE_BIDTRUST_APP_URL` at build time. Until one is set, the button is shown as disabled with "Demo URL not configured".

| Key | Action |
| --- | --- |
| ↓ / → / PageDown / Space | Next section |
| ↑ / ← / PageUp / Shift+Space | Previous section |
| Home / End, 1–6 | First / last / specific section |
| F | Fullscreen |

Deep links: `#contradiction`, `#today`, `#bidtrust`, `#retrieval`, `#authority`, `#live`.

Check after changes: `npm run build`, then `node scripts/visual/mentors-audit.mjs [--shots dir]`. It checks label overlap and clipping at desktop, projector and phone sizes, keyboard navigation, deep links, fullscreen, console errors and failed requests, and that the main deck links to the page.

## Data integrity notes

- All supplied figures are marked *pending reconciliation* until checked against the original artifacts.
- Metrics are reported separately and never combined into one accuracy figure.
- The Chapter 06 approval and purchase order are client-side only. They do not make purchases or payments, send messages, call suppliers, or connect to the BidTrust backend.
- The calculator shows illustrative projections, not verified ROI.
