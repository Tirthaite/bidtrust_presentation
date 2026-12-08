# Visual audit

Rendered checks of the redesigned site in headless Chromium (Playwright), serving the production build from `dist/`. Every screenshot below is in `docs/audit/`. "Before" images are from the deployed site (https://bidtrust-presentation.vercel.app) at the same scroll position.

## Before and after

| Chapter | Before | After (initial → mid → complete) |
|---|---|---|
| 01 Introduction | `../research/bidtrust-before-intro-1.png` | `intro-1-initial.jpg`, `intro-2-mid.jpg`, `intro-3-complete.jpg` |
| 02 Problem | `before-problem.jpg` | `problem-1-initial.jpg`, `problem-2-mid.jpg`, `problem-3-complete.jpg` |
| 03 Multi-agent | `before-agents.jpg` | `agents-1-initial.jpg`, `agents-2-mid.jpg`, `agents-3-complete.jpg`, inspector: `agents-4-inspector.jpg` |
| 04 Multimodal | `before-multimodal.jpg` | `multimodal-1-initial.jpg`, `multimodal-2-mid.jpg`, `multimodal-3-complete.jpg` |
| 05 Retrieval | `before-retrieval.jpg` | `retrieval-1-initial.jpg`, `retrieval-2-mid.jpg`, `retrieval-3-complete.jpg` |
| 06 Demonstration | `before-demo.jpg` | `demo-1-initial.jpg`, `demo-2-mid.jpg`, `demo-3-complete.jpg` |
| 07 Impact | `before-impact.jpg` | `impact-1-initial.jpg`, `impact-2-mid.jpg`, `impact-3-complete.jpg` |

Guided mode: `guided-0-welcome.jpg`, `guided-1-engine-focus.jpg` (spotlight + camera on the engine), `guided-2-sie-inspector.jpg` (cursor opened the Superlinked inspector), `guided-3-approval.jpg` (cursor approved the simulated PO), `guided-4-manual.jpg` (manual takeover with Resume).

Viewports: `intro-1920x1080.jpg`, `intro-1366x768.jpg`, `demo-1280x720.jpg`, `mobile-intro.jpg`, `mobile-agents.jpg`, `mobile-demo.jpg` (390 × 844). No horizontal page overflow was detected at 1920, 1366, 1280 or 390 px (checked with `scrollWidth > innerWidth`).

## What changed, chapter by chapter

- **All chapters.** The washed-out objects had 1 px strokes at 55% opacity. They are replaced by one illustration system with 2 px ink silhouettes, 1.25 px inner edges, three-tone faces and rounded silhouettes. The grid is a single SVG pattern, aligned to the scene origin and faded at the edges. Dotted links are now arrowed connectors with states (idle, active, done, blocked, conditional, feedback, reused). Information tokens (documents, records, audio, vectors, checks, holds) travel along the real paths.
- **01.** The coral box is now the Superlinked SIE engine, with a nameplate, module bays, a data-channel band, a state display, a beacon and ports. Inputs are recognisable objects: a tender binder with section tabs, a scanner with a scan line, a WhatsApp phone, a voice unit, a PDF quotation and a spreadsheet. Four distinct agent workstations sit on one plate, and a human approval console replaces the generic gate. Everything is visible before the animation starts (previously the agents were near-white).
- **02.** Six human department desks (warm sand, with chairs) sit on a conveyor lane, with amber wait clocks, growing paper piles and dashed re-verify loops. The three research findings are anchored to stations as amber notes and open the evidence drawer.
- **03.** The same desks re-form as blue agent stations around a supervisor tower. The engine feeds them through reused-evidence conduits. There is a negotiation feedback loop, a policy check and the human approval console.
- **04.** Each input enters its own module: LightOnOCR and Whisper (Superlinked SIE), the PDF text layer and the local Python parser (BidTrust). All lanes then pass through Qwen extraction, the BGE-M3 semantic engine and the Qwen3 reranker, ending in a structured quotation card. The missing-size branch to an RFI clarification is shown. The specimen cards use the new scanner, voice unit and spreadsheet.
- **05.** The exploded stack now uses rounded slabs with layer-specific props: binder and chunks, embedding nodes, dense/sparse lanes, rerank cards, reasoning module, policy gate, guard module and recommendation card.
- **06.** Tender, quotations, engine, four stations, the compliance gate with a held bay for Narmada, the negotiated Konkan note, the clarification pill and the approval console are all in one scene. The authorization panel uses the approval console, which turns mint only after approval.
- **07.** The final ecosystem is assembled from the same objects (inputs plate, engine, agent plate, supervisor, policy gate, approval console, recommendation). The comparison figure uses human desks against agent stations.

## Issues found and fixed during the audit

| Issue | Fix |
|---|---|
| Module labels on small blocks crossed the front edge and were unreadable | Small modules use a pill label under the block |
| Ch02 wait pills were hidden behind the next station; research notes overlapped the lane | Labels moved to a top layer; notes moved to the empty upper right with leader lines |
| GSAP `from` tweens on groups that also carried a layout `transform` displaced the approval console | Animated classes moved onto inner groups |
| Camera zoom spilled over the copy column | The scene clips while it is framed; maximum zoom is 1.35× |
| Spotlight dimming used CSS `filter`, which turned blurred shadows into grey blobs | Dimming uses opacity only |
| Hero idle frame rate was 41 fps (headless software rendering) | Blur-filter shadows replaced with flat two-layer shadows; CSS animations pause off-screen. The result is 60 fps |
| Stale spotlight after seeking in Judge Mode | Seeking clears the focus and rebuilds the current segment's cues |
| Inspector covered the player bar | The inspector moves up while Judge Mode is active |
| A stray packet showed at the SVG origin | A base-CSS opacity rule overrode the packet's SMIL opacity; rule removed |

## Performance (measured)

`requestAnimationFrame` intervals over 5 s, 1440 × 900, headless Chromium without a GPU:

| State | Before redesign (deployed) | After |
|---|---|---|
| Ch01 idle | 60.1 fps | 59.7 fps (p95 16.8 ms) |
| Judge Mode playing, Ch01 | n/a | 59.1 fps (p95 16.8 ms) |
| Ch03 idle | — | 60.1 fps |
| Ch06 idle | — | 60.1 fps |

The production bundle is 591 kB JS (191 kB gzip) and 92 kB CSS. Narration is 14 MP3 files totalling 2.1 MB, loaded one segment at a time. These figures come from one headless machine. They are not a guarantee for every laptop.

## Known limitations

- On phones, the illustrations keep a readable minimum width and pan sideways ("Swipe to explore"). They are not redrawn as separate vertical compositions.
- In the exploded Chapter 05 stack, the props on the lower slabs are partly covered by the slabs above. The layer explorer shows each layer's detail.
- Seeking inside a narration file needs HTTP range support. Vercel provides it. When a host does not, Judge Mode keeps the visuals on a virtual clock for the rest of that segment (verified in the test harness, which has no range support).
- Caption timing within a segment is proportional to sentence length over the real audio duration. It is not word-level alignment.

---

# Layout audit: clipping, overflow and the fixed bars

Run with `scripts/visual/layout-audit.mjs` (headless Chromium against `dist/`). For every screen, at 1920×1080, 1440×900, 1366×768, 1280×720, 1024×700, 768×1024 and 390×844, it checks the start and end of the screen plus every expandable or interactive state (cases open, Expand sections open, inspectors, all eight Chapter 05 layers in Engineering view, each Chapter 04 input format, the clarification path, the approved purchase order). It reports:

- content under the header or the bottom nav (measured against the bars' real rectangles)
- content wider than its stage, or cut off inside a scroll region
- scroll regions that sit under a bar
- illustration content outside its SVG frame
- the bottom nav being covered
- page-level horizontal overflow on narrow screens

## Result

| | Findings | Notes |
|---|---|---|
| Before | 184 layout findings (160 under the bottom nav, 24 under the header), 6 illustrations clipped or overflowing, 3 controls behind the nav that could not be clicked | Worst at 1024–1366 px wide and ≤ 768 px high |
| After | 0 | All seven sizes, all states |

Examples of what was wrong before (`docs/audit/layout/before-*.jpg`): at 1366×768 the Supervisor entry and the last agent in Chapter 03 sat behind the bottom nav and could not be clicked; opening a case in Chapter 02 or expanding all measurements in Chapter 05 pushed content 117–179 px under the nav or header with no way to scroll to it; the hero scene drew 86 SVG units outside its frame, toward the headline column. After: `after-*.jpg`.

## Root causes and the architecture that replaced them

1. **The stage was a fixed 100vh box with `overflow: hidden` above it.** Anything taller than the space between the two bars was cut off and unreachable. Fix: the stage is now a flex column whose padding is the measured safe area. Each column that holds text or cards is a scroll region bounded by that box (`styles/base.css`, "Scroll regions"). Grids use a single `minmax(0, 1fr)` row, so columns are constrained to the available height and scroll on their own, while headers, illustrations and both bars stay put.
2. **Bar sizes were constants repeated in several rules.** `layout/safeArea.ts` now measures the real header and bottom-nav heights (including the device bottom inset) and publishes `--hud-h`, `--bot-h`, `--app-h` and `--avail-h`. A `ResizeObserver` and resize/orientation listeners keep them current. Stage, scroll regions, inspector, player and native scroll padding all use these.
3. **Illustrations could draw outside their own viewBox.** `IsoScene` (and `FitSvg` for plain SVGs) measure the drawn content once on mount and grow the viewBox to include it, so nothing is clipped by its frame or spills over neighbouring text. Tooltips are positioned from the rendered element instead of hard-coded viewBox coordinates, so they stay correct.
4. **Centred overflow lost its top.** Columns are now constrained to the row height, so a tall column starts at the top and scrolls instead of being centred and cut off.
5. **Fixed blocks could shrink or be pushed.** Headers, stage bars and the closing row are `flex: none`; only the scene or the scroll region absorbs height.

## Interaction

- **Inner scrolling never navigates chapters by accident** (`layout/scrollGuard.ts`). A wheel gesture that began scrolling a column stays with that column until the user pauses, so trackpad inertia cannot leak into the horizontal track. A new gesture at the end of a column chains as usual, so the page is never trapped. Touch devices use `overscroll-behavior: contain`.
- **Scroll hints.** A soft fade appears on the edge of any column that has more content in that direction.
- **Opened content reveals itself** (`layout/reveal.ts`): Expand sections, Chapter 02 cases, the Chapter 06 clarification path and the simulated purchase order scroll into view, clear of both bars and of the Judge Mode player. The Chapter 05 explorer returns to the top when the layer changes.
- **Judge Mode** reveals each cursor target before moving to it, and the components above reveal what the cursor opens, so content is on screen before it is explained. Pause, seek, speed and manual takeover behave as before.
- Short desktop windows (≤ 800 px high) use tighter spacing before resorting to scrolling.

## Behaviour checks (1280×720)

| Check | Result |
|---|---|
| `--hud-h`, `--bot-h`, `--app-h`, `--avail-h` equal the measured values; they update on resize (1280×720 → 1440×900) | Pass |
| A continuous wheel gesture through the end of a column moves the column only (window scroll unchanged) | Pass |
| A new gesture at the end of the column moves the chapter track | Pass |
| Expanding the last Chapter 05 measurement leaves it inside the safe area; the bottom nav stays on top | Pass |
| Judge Mode at the approval cue: the purchase order is fully visible above the player (`after-judge-mode-reveal-1280x720.jpg`) | Pass |
| Judge Mode at 2×: chapters advance, cursor opens the Superlinked inspector, no page errors | Pass |

## Known limits

- The audit measures layout, not taste. Columns that need scrolling at ≤ 768 px high show a fade hint rather than fitting everything at once.
- Wheel handling was tested with synthetic wheel events. Real trackpad inertia varies by device, so the 140 ms gesture gap may need tuning.
- Chromium only. Safari and Firefox were not run.

---

# Visibility audit: faded components, stale animation states and connectors

Run with `scripts/visual/visibility-audit.mjs` (headless Chromium, 1440 × 900). For every illustrated component (stations, engine, gates, modules, documents and focus groups) it multiplies the opacity of the element and all its ancestors and reads the saturation and brightness of every CSS filter on that chain. It flags any component below 0.7 effective opacity or 0.6 saturation, and any chapter headline or intro below 0.95 opacity. It does this in:

- **normal scrolling** at timeline progress 0, 0.25, 0.5, 0.75 and 1 on every screen with an illustration
- **reverse scrolling** from the end of Chapter 07 back to each screen
- **direct chapter links** (`#intro` … `#impact`)
- **Judge Mode** at one spotlight cue per chapter, then **paused**, then after a **2× speed change**, then after **exit** (it also checks for leftover spotlight classes or camera transforms)

| | Findings |
|---|---|
| Deployed site before this change | 269 (39 in resting scroll states, 50 at progress 0, 10 after reverse scrolling, 32 on direct links, 136 in Judge Mode or paused, 2 after exiting) |
| After | 0, with 8 Judge Mode spotlights checked |

Screenshots: `docs/audit/visibility/before-*.jpg` (deployed site) and `after-*.jpg`, at progress 0 / 0.5 / 1, on direct links, after reverse scrolling, in Judge Mode and after exit.

## Root causes

1. **`filter` tweens never returned to normal.** Several timelines used `from({ filter: 'saturate(0)' })`. GSAP cannot interpolate a filter back to `none`, and the `.hot` hover rule also put a CSS transition on `filter`. The Superlinked engine in Chapter 03 stayed fully grey at the end of the timeline, after reverse scrolling and after leaving Judge Mode. The policy gate was affected too.
2. **Components faded in on a scrubbed timeline.** A scrubbed timeline is on screen at every progress value, including 0. Entrance tweens from opacity 0–0.35 or saturation 0–0.2 therefore showed washed-out agents (Chapter 01), stations and gates (Chapter 06), an empty retrieval stack (Chapter 05 at `#retrieval`) and invisible ecosystem pieces (Chapter 07) whenever a visitor arrived early or by link.
3. **The spotlight compounded.** Every `[data-focus]` group outside the focus was set to 0.32 opacity, including groups nested in other dimmed groups (0.32 × 0.32 = 0.10). In Chapter 03 the agents and floor almost disappeared, and in Chapter 01 the focused agents themselves were dimmed.
4. **Hover replaced GSAP's position.** GSAP positions SVG groups with the `transform` attribute. The hover rule set the CSS `transform` property on the same element, which overrides the attribute, so a hovered component jumped out of place.
5. **A `from` opacity tween read an SVG attribute.** The Chapter 03 "ghost" line dots ended at 0.6 instead of 0.
6. **Chapter copy was scrubbed.** Headings faded in on the scrubbed timeline, so direct links and Judge Mode jumps landed on half-transparent text.

## Fixes

- **One visibility rule for builds** (documented on `Screen`): illustrated components enter with motion only, never with opacity or filter tweens. Connectors keep at least 0.4 opacity, unless the objects they join are still moving into place. Only labels, notes and travelling tokens fade fully. Every chapter timeline follows it.
- **Spotlight** (`styles/iso.css`): only top-level branches of a scene that do not contain the focus are eased back, once, to 0.84 opacity and 0.62 saturation. The focused component gains an ink edge and a contact shadow, and its connections keep animating.
- **Hover** lifts the children with the independent `translate` property, which composes with their own transforms, and leaves the GSAP-positioned element alone.
- **Copy reveal:** `Screen` has a `reveal` selector. Headings and intro lists are revealed once, the first time a screen is in view, and are never scrubbed.
- **Idle states:** human department desks no longer carry the idle-agent styling, and idle agents use saturation 0.85.

## Connectors and labels

- **Chapter 03.** Connectors follow isometric lanes on the floor and meet each object at the edge of its base plate, so none run under another component and every arrowhead lands on a visible edge:
  - the evidence bus runs from the engine port around the floor perimeter to one side of each station
  - each supervisor link uses its own lane through the gaps between stations
  - the outcome lanes run to the policy check and back to Financial without crossing
  - each agent's status is merged into its name label, which removes the floating "running" pills that covered the Supervisor label
- **Chapter 07.** The ecosystem is spaced so that no two plates overlap. Links use `linkObjects` (`isometric/geometry.ts`), which leaves from the plate side facing the target and arrives on the target's facing side with axis-aligned tangents.
- **Chapter 06.** Status pills size to their text, so "Clarification required" is no longer cut off. The clarification note sits beside the RFI agent with a leader line instead of on top of the engine. Token labels sit on the side away from the gate and console, and the JSON and negotiation notes no longer overlap.

## Procurement timeline messaging

- The primary proposition everywhere is **Multiple months → Approximately 1 week**, labelled as BidTrust's projected enterprise target, not a measured production outcome. It appears in the Chapter 03 proposition, the Chapter 07 impact section, the evidence drawer, presenter notes and Judge Mode narration and captions.
- Chapter 02 keeps the problem framing: the illustrative timeline is labelled "cycles can exceed 30 days" next to the documented several-month cases. The narration says the cycle "runs past thirty days" and keeps the twelve-month CAG case.
- The calculator no longer derives a percentage cycle-time reduction. Its cycle lengths stay editable and are shown as your own assumptions ("35 d → 7 d" by default).
- Regenerated narration: `02-problem` and `03-target`. A Deepgram transcription of both clips matches the new wording.
