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
