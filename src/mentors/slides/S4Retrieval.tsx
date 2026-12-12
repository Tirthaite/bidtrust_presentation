/** Section 4: from full-document reasoning to Superlinked-powered retrieval. */
import { Flow, Packet, Plate, Shadow, Token, Cyl, PdfQuote, TenderBinder, Scanner, Footprint, palette, INK } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import { Blueprint, Chip, Glow, Mark, Trail } from '../art/deco'
import { At, Bubble, Chunk, ClauseCard, Gauge, LlmBox, Module, Person, VerifyGate, sp, wd } from '../art/kit'

const W = 1600, H = 640
const O = { x: 0, y: 0 }
const A = { x: 268, y: 395 }
const B = { x: 720, y: 395 }
const C = { x: 1240, y: 385 }
const Z = 10

// Stage B: a 4 × 3 grid of chunks. Index 9 is the decisive clause; 2 and 5 are "similar".
const GRID = Array.from({ length: 12 }, (_, i) => ({ i, x: -20 + (i % 4) * 30, y: -40 + Math.floor(i / 4) * 24 }))
const DECISIVE = 9
const SIMILAR = [2, 5]
const TRAY = { x: 80, y: 80 }

// Stage C: pipeline laid out along the screen horizontal (world direction (1, -1)).
/** Screen offset → world (x, y) on the ground plane. */
const ws = (sx: number, sy: number): [number, number] => { const a = sx / 0.866; return [(a + 2 * sy) / 2, (2 * sy - a) / 2] }
const cx = { bind: -232, ocr: -158, fork: -78, hyb: 2, rer: 82, gate: 162, out: 228 }
const FORK = 46
const cpt = (sx: number, sy = 0): [number, number, number] => [...ws(sx, sy), Z + 14] as [number, number, number]
const gpt = (sx: number, sy = 0, z = Z): [number, number, number] => [...ws(sx, sy), z] as [number, number, number]
const C_TOP = wd(C, [cpt(cx.ocr + 26), cpt(cx.fork - 30), cpt(cx.fork - 12, -FORK), cpt(cx.fork + 12, -FORK), cpt(cx.hyb - 30), cpt(cx.out - 20)], 14)
const C_BOT = wd(C, [cpt(cx.fork - 30), cpt(cx.fork - 12, FORK), cpt(cx.fork + 12, FORK), cpt(cx.hyb - 30)], 14)
const C_IN = wd(C, [cpt(cx.bind + 20), cpt(cx.ocr - 26)])
const SL: [number, number][] = [[cx.ocr, 0], [cx.fork, -FORK], [cx.rer, 0]] // Superlinked-served steps

export function S4Retrieval() {
  const build: Build = (tl, q) => {
    // A: everything into one prompt.
    tl.from(q('.s4-a'), { y: 70, duration: 0.8 }, 0.15)
    tl.from(q('.s4-a-obj'), { y: -40, stagger: 0.08, duration: 0.55, ease: 'back.out(1.6)' }, 0.4)
    tl.from(q('.s4-a-flow'), { opacity: 0, duration: 0.3 }, 0.8)
    tl.from(q('.gauge-ok'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.6, ease: 'none' }, 0.9)
    tl.from(q('.gauge-fill'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.9, ease: 'power1.in' }, 1.1)
    tl.from(q('.gauge-spill'), { scale: 0, transformOrigin: '50% 100%', duration: 0.3, ease: 'back.out(2)' }, 1.95)
    tl.from(q('.s4-a-tag'), { opacity: 0, y: 8, stagger: 0.15, duration: 0.35 }, 1.7)
    tl.from(q('.s4-a-q'), { scale: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(2.4)' }, 2.2)

    // B: chunk, embed, retrieve the similar passages.
    tl.from(q('.s4-b'), { y: 70, duration: 0.8 }, 2.4)
    tl.from(q('.s4-b-obj'), { y: -40, stagger: 0.08, duration: 0.5, ease: 'back.out(1.6)' }, 2.6)
    GRID.forEach((g, k) => tl.from(q(`.s4-chunk-${g.i}`), { x: -80 - g.x * 0.5, y: -40 - g.y * 0.3, duration: 0.45, ease: 'power2.out' }, 2.9 + k * 0.035))
    tl.from(q('.s4-vec'), { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.1, duration: 0.35, ease: 'back.out(2)' }, 3.4)
    tl.from(q('.s4-b-flow'), { opacity: 0, duration: 0.3 }, 3.6)
    tl.from(q('.s4-hit'), { y: -50, stagger: 0.12, duration: 0.5, ease: 'power2.inOut' }, 3.9)
    tl.from(q('.s4-b-tag'), { opacity: 0, y: 8, stagger: 0.18, duration: 0.35 }, 4.3)
    tl.from(q('.s4-miss'), { scale: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(2.4)' }, 4.6)

    // C: Superlinked-powered pipeline.
    tl.from(q('.s4-c'), { y: 70, duration: 0.8 }, 4.9)
    tl.from(q('.s4-bus'), { y: 30, duration: 0.6, ease: 'power3.out' }, 5.1)
    tl.from(q('.s4-c-obj'), { y: -46, stagger: 0.08, duration: 0.5, ease: 'back.out(1.7)' }, 5.3)
    tl.from(q('.s4-c-flow'), { opacity: 0, duration: 0.4 }, 5.9)
    tl.from(q('.s4-c-tag'), { opacity: 0, y: 8, stagger: 0.07, duration: 0.3 }, 5.8)
    const tok = q('.s4-tok')
    tl.to(tok, { opacity: 1, duration: 0.15 }, 6.3)
    tl.to(tok, { motionPath: { path: '#s4-c-top' }, duration: 1.8, ease: 'power1.inOut' }, 6.3)
    tl.to(tok, { opacity: 0, duration: 0.15 }, 8.0)
    tl.from(q('.gate-beam'), { opacity: 0.2, duration: 0.25, repeat: 2, yoyo: true }, 7.6)
    tl.from(q('.s4-clause'), { y: 40, scale: 0.6, transformOrigin: '50% 100%', duration: 0.6, ease: 'back.out(1.8)' }, 8.0)
    tl.from(q('.s4-found'), { opacity: 0, y: 12, duration: 0.45 }, 8.3)
    tl.from(q('.s4-v-a'), { opacity: 0, y: 8, duration: 0.35 }, 2.3)
    tl.from(q('.s4-v-b'), { opacity: 0, y: 8, duration: 0.35 }, 4.7)
    tl.from(q('.s4-v-c'), { opacity: 0, y: 8, duration: 0.35 }, 8.5)
    tl.from(q('.s4-step-1'), { opacity: 0, duration: 0.5 }, 2.3)
    tl.from(q('.s4-step-2'), { opacity: 0, duration: 0.5 }, 4.7)
  }

  const a = (x: number, y: number, z = 0) => sp(A, x, y, z)
  const b = (x: number, y: number, z = 0) => sp(B, x, y, z)

  return (
    <Slide index={3} build={build} label="Section 4: the journey to Superlinked">
      <Head n="04" kicker="The technical discovery"
        lines={[<span className="mu">Relevant information.</span>, <>Decisive evidence. <span className="hl">Not the same thing.</span></>]}
        desc="From full-document reasoning to vector retrieval, our architecture evolved towards a Superlinked-powered pipeline combining semantic search, lexical retrieval and reranking."
        keys={[{ tone: 'coral', label: 'Superlinked SIE', at: 5.1 }, { tone: 'blue', label: 'BidTrust local processing', at: 5.4 }, { tone: 'violet', label: 'Retrieval and matching', at: 3.4 }, { tone: 'mint', label: 'Verified evidence', at: 7.6 }]} />
      <Art w={W} h={H} crop={[108, 624]} top label="Three stages. A: a whole tender is sent into an LLM, overflowing the context limit and returning an unverified answer. B: the tender is chunked and embedded; retrieval returns similar passages but misses the decisive clause. C: extraction, semantic embeddings and keyword retrieval feed hybrid ranking, domain reranking and source verification, powered in part by Superlinked, and the critical compliance clause is found with its source."
        html={<>
          <Tag x={A.x} y={138} tone="paper" size={1.15} className="s4-a-tag" sub="send the whole tender">A · Full-document reasoning</Tag>
          <Tag x={B.x} y={138} tone="paper" size={1.15} className="s4-b-tag" sub="chunk · embed · retrieve similar">B · Vector retrieval</Tag>
          <Tag x={C.x} y={138} tone="coral" size={1.15} className="s4-c-tag" sub="retrieve · rank · verify">C · Superlinked-powered intelligence</Tag>

          <Tag className="s4-a-tag" x={a(70, 60, 100).x + 70} y={a(70, 60, 100).y + 4} tone="red">token limit</Tag>
          <Tag className="s4-a-tag" x={a(-60, 40).x - 40} y={a(-60, 40).y + 74} tone="paper" dot>large context</Tag>
          <Tag className="s4-a-tag" x={a(110, 110).x} y={a(110, 110).y + 36} tone="plain">request-size limits</Tag>

          <Tag className="s4-b-tag" x={b(TRAY.x, TRAY.y).x + 64} y={b(TRAY.x, TRAY.y).y + 34} tone="amber" dot>relevant</Tag>
          <Tag className="s4-b-tag" x={b(GRID[DECISIVE].x, GRID[DECISIVE].y).x - 100} y={b(GRID[DECISIVE].x, GRID[DECISIVE].y).y + 46} tone="red" dot>decisive clause missed</Tag>
          <Tag className="s4-b-tag" x={b(80, -90, 80).x + 20} y={b(80, -90, 80).y - 18} tone="violet" dot>vector index</Tag>

          <Tag className="s4-c-tag" x={C.x + cx.ocr - 28} y={C.y + 56} tone="coral" sub="LightOnOCR" size={0.92}>extraction</Tag>
          <Tag className="s4-c-tag" x={C.x + cx.fork} y={C.y - FORK - 72} tone="coral" sub="BGE-M3" size={0.92}>semantic</Tag>
          <Tag className="s4-c-tag" x={C.x + cx.fork + 4} y={C.y + FORK + 50} tone="blue" size={0.92}>keyword</Tag>
          <Tag className="s4-c-tag" x={C.x + cx.hyb + 56} y={C.y + 104} tone="blue" size={0.92}>hybrid ranking</Tag>
          <Tag className="s4-c-tag" x={C.x + cx.rer + 8} y={C.y - 82} tone="coral" sub="Qwen Reranker" size={0.92}>domain reranking</Tag>
          <Tag className="s4-c-tag" x={C.x + cx.gate + 14} y={C.y + 64} tone="mint" dot size={0.92}>evidence verified</Tag>
          <Tag className="s4-found is-big" x={C.x + 132} y={C.y - 162} tone="ink" dot sub={<span style={{ color: '#C9CEDA' }}>mandatory · source page cited</span>}>critical compliance clause</Tag>
          <Tag className="s4-c-tag" x={C.x - 20} y={C.y + 186} tone="coral" dot size={0.88}>Superlinked SIE powers OCR, embeddings and reranking</Tag>
          <Tag className="s4-v-a" x={A.x} y={596} tone="red" dot size={0.92}>unverified</Tag>
          <Tag className="s4-v-b" x={B.x} y={596} tone="amber" dot size={0.92}>incomplete</Tag>
          <Tag className="s4-v-c" x={C.x + 210} y={604} tone="mint" dot size={0.92}>verified</Tag>
        </>}
        deco={<>
          <Glow x={A.x} y={A.y} rx={260} color={palette.red} opacity={0.07} />
          <Glow x={B.x} y={B.y} rx={280} color={palette.violet} opacity={0.12} />
          <Glow x={C.x} y={C.y} rx={360} color={palette.coral} opacity={0.2} breathe />
          <Blueprint c={{ x: A.x, y: A.y + 10 }} w={262} opacity={0.24} />
          <Blueprint c={{ x: B.x, y: B.y + 10 }} w={282} opacity={0.24} />
          <Blueprint c={{ x: C.x, y: C.y + 10 }} w={342} opacity={0.3} double />
          <Mark x={40} y={212} code="A" />
          <Mark x={510} y={212} code="B" />
          <Mark x={1010} y={212} code="C" />
          <Mark x={1566} y={560} />
        </>}>
        {/* journey between the three stages */}
        <g className="s4-step-1"><Trail d={`M${A.x + 160} 138 H${B.x - 140}`} color={INK} opacity={0.5} arrow /></g>
        <g className="s4-step-2"><Trail d={`M${B.x + 132} 138 H${C.x - 200}`} color={palette.coral} opacity={0.7} arrow /></g>
        {/* stage A: tokens spilling past the limit */}
        <Chip x={A.x + 150} y={232} text="tok" tone="#F6D2D2" delay={0.3} size={9.5} />
        <Chip x={A.x + 190} y={282} text="tok" tone="#F6D2D2" delay={1.4} size={9.5} />
        <Chip x={A.x - 170} y={250} text="60 pp" delay={0.8} size={9.5} />
        {/* stage B: similarity scores */}
        <Chip x={B.x + 112} y={340} text="0.82" tone="#FCEBC4" delay={0.5} size={9.5} />
        <Chip x={B.x + 58} y={318} text="0.79" tone="#FCEBC4" delay={1.6} size={9.5} />
        <Chip x={B.x - 56} y={384} text="0.41" tone="#F6D2D2" delay={2.2} size={9.5} />

        {/* ── A ─────────────────────────────────────────────────────── */}
        <g transform={`translate(${A.x} ${A.y})`}><g className="s4-a">
          <Shadow x={-115} y={-115} w={230} d={230} spread={10} round />
          <Plate x={-115} y={-115} w={230} d={230} h={Z} r={22} t="#E8E4F4" />
        </g>
          <g className="s4-a-flow"><Flow d={wd(O, [[-60, 30, Z + 44], [20, 30, Z + 44], [20, -20, Z + 44]], 16)} state="active" color={palette.red} width={5} arrow="end" /></g>
          <At c={O} x={-62} y={30} z={Z} s={1.25} className="s4-a-obj"><TenderBinder label="60 pp" h={30} /></At>
          <At c={O} x={-62} y={30} z={Z + 37} s={1.25} className="s4-a-obj"><TenderBinder label="annex" h={22} /></At>
          <At c={O} x={30} y={-40} z={Z} className="s4-a-obj"><LlmBox s={86} h={76} /></At>
          <At c={O} x={70} y={60} z={Z} className="s4-a-obj"><Gauge h={128} fill={1.15} /></At>
          <At c={O} x={30} y={-40} z={Z + 96}><g className="s4-a-q"><Bubble text="unverified ?" fill="#F6D2D2" size={12} /></g></At>
        </g>
        <Packet path={wd(A, [[-60, 30, Z + 44], [20, 30, Z + 44], [20, -20, Z + 44]], 16)} kind="doc" dur={1.6} scale={1.1} />
        <Packet path={wd(A, [[-60, 30, Z + 44], [20, 30, Z + 44], [20, -20, Z + 44]], 16)} kind="doc" dur={1.6} delay={0.5} scale={1.1} />
        <Packet path={wd(A, [[-60, 30, Z + 44], [20, 30, Z + 44], [20, -20, Z + 44]], 16)} kind="doc" dur={1.6} delay={1.05} scale={1.1} />

        {/* ── B ─────────────────────────────────────────────────────── */}
        <g transform={`translate(${B.x} ${B.y})`}>
          <g className="s4-b">
            <Shadow x={-125} y={-125} w={250} d={250} spread={10} round />
            <Plate x={-125} y={-125} w={250} d={250} h={Z} r={22} t="#E8E4F4" />
            <Footprint x={-34} y={-52} z={Z} w={124} d={94} r={10} opacity={0.4} />
            <Footprint x={TRAY.x - 30} y={TRAY.y - 26} z={Z} w={64} d={52} r={10} color={palette.amber} dash="5 4" opacity={0.9} />
          </g>
          <g className="s4-b-flow">
            <Flow d={wd(O, [[30, -50, Z], [30, -90, Z], [55, -90, Z]], 12)} state="active" color={palette.violet} arrow="end" />
            <Flow d={wd(O, [[80, -60, Z], [80, 40, Z]], 12)} state="active" color={palette.amber} arrow="end" />
          </g>
          <At c={O} x={-90} y={-40} z={Z} s={0.9} className="s4-b-obj"><PdfQuote sheets={4} /></At>
          <At c={O} x={-90} y={60} z={Z} className="s4-b-obj"><Person shirt={palette.blue} skin={1} pose="point" facing="right" /></At>
          {GRID.map((g) => (
            <At key={g.i} c={O} x={g.x} y={g.y} z={Z}>
              <g className={`s4-chunk-${g.i}`}>
                <Chunk t={g.i === DECISIVE ? palette.red : SIMILAR.includes(g.i) ? palette.amber : 'paper'} />
              </g>
            </At>
          ))}
          <At c={O} x={GRID[DECISIVE].x} y={GRID[DECISIVE].y} z={Z + 30}><g className="s4-miss"><Bubble text="?" fill={palette.red} size={12} /></g></At>
          {/* vector index */}
          {[0, 1, 2].map((k) => (
            <At key={k} c={O} x={80} y={-90} z={Z + k * 18}><g className="s4-vec"><Cyl r={22} h={16} t={k === 2 ? 'violet' : 'neutral'} /></g></At>
          ))}
          {/* retrieved tray */}
          {SIMILAR.map((i, k) => <At key={i} c={O} x={TRAY.x - 6 + k * 14} y={TRAY.y - 8 + k * 14} z={Z + k * 7}><g className="s4-hit"><Chunk t={palette.amber} /></g></At>)}
        </g>

        {/* ── C ─────────────────────────────────────────────────────── */}
        <g transform={`translate(${C.x} ${C.y})`}>
          <g className="s4-c">
            <Shadow x={-150} y={-150} w={300} d={300} spread={12} round />
            <Plate x={-150} y={-150} w={300} d={300} h={Z} r={26} t="#F7E4DC" />
          </g>
          {/* Superlinked SIE pads under the model-backed steps, joined by one inference line */}
          <g className="s4-bus">
            {SL.map(([sx, sy], i) => { const [x, y] = ws(sx, sy); return <Plate key={i} x={x - 34} y={y - 34} z={Z} w={68} d={68} h={5} r={14} t="coral" /> })}
            <Flow d={wd(O, [gpt(cx.ocr, -30, Z + 5), gpt(cx.ocr, -72, Z + 5), gpt(cx.rer, -72, Z + 5), gpt(cx.rer, -30, Z + 5)], 18)} state="reused" color={palette.coral} arrow="none" width={2} />
          </g>
          <g className="s4-c-flow">
            <Flow d={wd(O, [gpt(cx.bind + 20), gpt(cx.ocr - 26)])} state="active" color={palette.coral} arrow="none" />
            <Flow d={wd(O, [gpt(cx.ocr + 26), gpt(cx.fork - 30), gpt(cx.fork - 12, -FORK), gpt(cx.fork + 12, -FORK), gpt(cx.hyb - 30), gpt(cx.out - 24)], 14)} state="active" color={palette.coral} />
            <Flow d={wd(O, [gpt(cx.fork - 30), gpt(cx.fork - 12, FORK), gpt(cx.fork + 12, FORK), gpt(cx.hyb - 30)], 14)} state="active" color={palette.blue} arrow="none" />
          </g>
          {(() => { const w = (sx: number, sy = 0) => ws(sx, sy); return (<>
            <At c={O} x={w(cx.bind)[0]} y={w(cx.bind)[1]} z={Z} s={0.6} className="s4-c-obj"><TenderBinder label="60 pp" h={34} /></At>
            <At c={O} x={w(cx.ocr)[0]} y={w(cx.ocr)[1]} z={Z + 5} s={0.6} className="s4-c-obj"><Scanner /></At>
            <At c={O} x={w(cx.fork, -FORK)[0]} y={w(cx.fork, -FORK)[1]} z={Z + 5} className="s4-c-obj"><Module glyph="vec" t="coral" s={42} h={24} /></At>
            <At c={O} x={w(cx.fork, FORK)[0]} y={w(cx.fork, FORK)[1]} z={Z} className="s4-c-obj"><Module glyph="key" t="blue" s={42} h={24} /></At>
            <At c={O} x={w(cx.hyb)[0]} y={w(cx.hyb)[1]} z={Z} className="s4-c-obj"><Module glyph="merge" t="blue" s={46} h={28} /></At>
            <At c={O} x={w(cx.rer)[0]} y={w(cx.rer)[1]} z={Z + 5} className="s4-c-obj"><Module glyph="rank" t="coral" s={46} h={28} /></At>
            <At c={O} x={w(cx.gate)[0]} y={w(cx.gate)[1]} z={Z} s={0.8} className="s4-c-obj"><VerifyGate /></At>
            <At c={O} x={w(cx.out)[0]} y={w(cx.out)[1]} z={Z}><g className="s4-clause"><ClauseCard />
            <g className="s4-focus" transform="translate(0 -56)">
              {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], k) => <g key={k} transform={`translate(${sx * 50} ${sy * 58}) scale(${sx} ${sy})`}><path className="m-focus ambient-css" d="M0 14 V0 H14" fill="none" stroke={palette.coral} strokeWidth={2.4} strokeLinecap="round" /></g>)}
            </g>
          </g></At>
          </>) })()}
        </g>
        <path id="s4-c-top" d={C_TOP} fill="none" stroke="none" />
        <Packet path={C_IN} kind="doc" dur={1.4} />
        <Packet path={C_TOP} kind="vector" dur={2.6} delay={0.4} />
        <Packet path={C_BOT} kind="text" dur={1.4} delay={0.2} />
        <g className="s4-tok" opacity={0}><g transform="scale(1.4)"><Token kind="evidence" color={palette.amber} /></g></g>
      </Art>
    </Slide>
  )
}
