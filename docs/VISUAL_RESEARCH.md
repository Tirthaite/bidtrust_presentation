# Visual research

Short, implementation-focused notes. Search was done with the dev-only script `scripts/research/tavily.mjs` (basic depth, 5 results, no raw content, cached in `.cache/tavily/`). Visual inspection was done in headless Chromium through Playwright at 1440 × 900. Only the references below were opened and screenshotted; the screenshots are in `docs/research/`.

| # | Reference | Screenshots |
|---|---|---|
| 1 | https://designed-to-scale.vercel.app (Caching, Message Queues lessons) | `dts-caching-1/2.jpg`, `dts-queues-1/2.jpg`, `designed-to-scale-1.png` |
| 2 | https://illos.dev/library/isometric | `illos-isometric-1/2.jpg` |
| 3 | Supplied references (hex service blocks, isometric server desk, washed-out desk) | in the brief |
| 4 | https://stripe.com | `stripe-1/2.jpg` |
| 5 | https://railway.com | `railway-1/2.jpg` |
| 6 | https://linear.app, https://vercel.com | `linear-*.jpg`, `vercel-*.jpg` |
| 7 | Current BidTrust site (before) | `bidtrust-before-intro-1/2.png` |

## 1. Designed to Scale (primary benchmark)

- **Visual principle.** Warm cream canvas (`#FBF6EF`) with a fine isometric grid in warm grey (`rgb(154,146,134)`) at low opacity. Objects are pastel, but every object has a near-black outline (`rgb(29,27,24)`, 1.5–2.2 px), so nothing looks faded.
- **Component pattern.** Services are rounded isometric cubes whose silhouette reads as a rounded hexagon. The top face is lighter than the two side faces, and the right face is darkest. An icon sits on the top face and an upright two-line label on the front. Databases are cylinders with a thick rim. Users stand on a rounded slab platform.
- **Annotations.** Pill labels with a 2 px ink outline and a hard 2 px offset shadow (neo-brutalist). Metric cards use monospace. Each pill sits next to the object it describes.
- **Connectors.** Solid ink lines with arrowheads (double-headed for request/response), plus small coloured packets placed on the line. A dashed rounded rectangle marks a queue lane.
- **Animation.** It steps through states (step 1…13) rather than looping constantly. Objects appear or change between steps; packets move only along active links.
- **Applied to BidTrust.** This sets the stroke weight (2 px outer, 1.25 px inner edges), the rounded block primitive (`RoundBlock`), the pill annotations, the arrowed connectors, the grid pattern and the step-based motion. The site is driven by scroll steps and Judge Mode cues, not ambient loops.

## 2. Illos isometric library

- **Visual principle.** Line-art isometric machines on rounded base plates. Small details (vents, drawers, LEDs, labels on faces) make each machine recognisable.
- **Component pattern.** A base plate with a bevelled rim, a main machine body and a single accent colour for the active part. Dashed footprints show where a part will land.
- **Animation.** One idea per illustration: a drawer slides open, a block lands on a seat, records rise.
- **Applied to BidTrust.** Every object gets a base plate (`Plate`). Faces carry functional details (drawers on the catalogue, vents and module bays on the Superlinked engine, a scanner bed and scan line, a phone bezel). Dashed footprints mark held or waiting states. The site uses only our own SVG; no Illos assets are copied.

## 3. Supplied references

- Image 1/3 (hex services) confirm the outline-and-pastel approach above.
- Image 2 (isometric server desk) shows a central machine with documents, phone and monitors arranged around it on one shared floor, joined by ground-level cables. **Applied:** the Superlinked engine is a central machine with ground-level conduits to inputs and agents. The chapter scenes are one shared floor, not floating objects.
- Image 4 (washed-out desk) is the anti-pattern: low contrast, gradients, no outlines. It matches the old BidTrust problem shown in `bidtrust-before-intro-1.png`, where agents fade to near-white and links are faint dots.

## 4. Stripe

- **Visual principle.** Product UI shown as real, legible objects (terminal, checkout) with real numbers. Generous whitespace, one focal object per card.
- **Applied.** Numbers in the illustrations are only the project's own verified or labelled figures, set in monospace pill badges, and are never invented.

## 5. Railway

- **Visual principle.** Strong hierarchy: one headline, one hero object, restrained colour. An illustrated environment sits behind the product.
- Linear and Vercel were captured but not analysed further: neither uses isometric illustration, so they added nothing beyond the Railway notes.
- **Applied.** Each chapter gets one dominant scene (60–75% width) and a short copy column. Layouts vary: hero ecosystem, wide workflow, hub-and-spoke, exploded stack and simulation.

## Implementation decisions

| Decision | Reason | Complexity | Performance |
|---|---|---|---|
| Custom SVG + React, GSAP (existing) | The style is flat-shaded vector; WebGL is unnecessary | Medium | Low cost; static paths |
| `RoundBlock` primitive (rounded silhouette + clip) | Gives the reference's soft rounded cubes | Medium | One clipPath per block |
| Ink outline 2 px / inner 1.25 px | Contrast fix for the washed-out look | Low | None |
| SVG `<pattern>` ground grid | One element instead of hundreds of lines | Low | Cheap |
| SMIL `animateMotion` packets, paused off-screen via `svg.pauseAnimations()` | Cheap ambient flow, stops when hidden | Low | Paused off-screen |
| Step/scroll-driven state changes | Motion explains a step instead of looping | Medium | Scrubbed timelines only |
