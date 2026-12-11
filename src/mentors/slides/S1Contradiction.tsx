/** Section 1: information moves in seconds, decisions take weeks. */
import type { CSSProperties } from 'react'
import { Flow, Packet, Plate, Shadow, Prism, PaperPile, PdfQuote, Footprint, palette, INK, leftPlane } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import { Blueprint, Chip, Glow, Mark, Rings, Ruler, Stamp, Trail } from '../art/deco'
import { At, AiCore, Antenna, Building, Cabinet, Clock, Laptop, PayPhone, Person, ServerRack, Bubble, sp, wd } from '../art/kit'

const W = 1600, H = 720
const L = { x: 420, y: 400 }
const R = { x: 1180, y: 400 }
const K = 1.18
const O = { x: 0, y: 0 }
const S = 170
const Z = 10

const fast = [
  wd(O, [[-30, -10, Z], [-105, -10, Z], [-105, -70, Z]], 14),
  wd(O, [[-20, 20, Z], [-105, 20, Z], [-105, 40, Z]], 14),
  wd(O, [[0, 40, Z], [0, 100, Z], [-20, 100, Z]], 14),
  wd(O, [[40, -10, Z], [95, -10, Z], [95, 20, Z]], 14),
  wd(O, [[20, -50, Z], [20, -120, Z], [95, -120, Z]], 14),
  wd(O, [[40, 20, Z], [70, 20, Z], [70, 110, Z], [120, 110, Z]], 14),
]
const queue = wd(O, [[-150, 122, Z], [150, 122, Z]])
// Information leaves the fast world and lands in the slow one.
const HANDOVER = 'M640 220 C 730 96, 870 96, 962 214'

function Hourglass() {
  return (
    <g>
      <circle r={30} fill={INK} transform="translate(2.5 2.5)" />
      <circle r={30} fill="#fff" stroke={INK} strokeWidth={2} />
      <circle r={24} fill="none" stroke={INK} strokeWidth={0.8} strokeDasharray="1 4" />
      <path d="M-10 -15 H10 M-10 15 H10" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-8 -15 Q-8 -3 0 0 Q8 -3 8 -15 Z" fill={palette.amber} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M-8 15 Q-8 3 0 0 Q8 3 8 15 Z" fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M-6 15 Q0 7 6 15 Z" fill={palette.amber} />
      <path className="m-glow ambient-css" d="M0 0 V12" stroke={palette.amber} strokeWidth={1.6} strokeDasharray="1.5 2.5" />
    </g>
  )
}


function Calendar() {
  return (
    <g>
      <Shadow x={-16} y={-6} w={32} d={12} spread={3} />
      <Prism x={-3} y={-2} w={6} d={4} h={30} t="slate" sw={1.3} />
      <g transform={leftPlane(-26, 0, 92)}>
        <rect x={2} y={2} width={52} height={54} rx={4} fill={INK} />
        <rect x={0} y={0} width={52} height={54} rx={4} fill="#fff" stroke={INK} strokeWidth={1.6} />
        <rect x={0} y={0} width={52} height={12} rx={4} fill={palette.red} stroke={INK} strokeWidth={1.6} />
        {Array.from({ length: 20 }, (_, i) => {
          const cx = 7 + (i % 5) * 9.5, cy = 19 + Math.floor(i / 5) * 9
          return i < 17
            ? <path key={i} d={`M${cx - 2.6} ${cy - 2.6} L${cx + 2.6} ${cy + 2.6} M${cx + 2.6} ${cy - 2.6} L${cx - 2.6} ${cy + 2.6}`} stroke={palette.red} strokeWidth={1.3} strokeLinecap="round" opacity={0.85} />
            : <circle key={i} cx={cx} cy={cy} r={2} fill={INK} opacity={0.25} />
        })}
      </g>
    </g>
  )
}

export function S1Contradiction() {
  const build: Build = (tl, q) => {
    tl.from(q('.s1-island'), { y: 80, stagger: 0.25, duration: 1, ease: 'power3.out' }, 0.1)
    tl.from(q('.s1-l-obj'), { y: -50, stagger: 0.05, duration: 0.55, ease: 'back.out(1.8)' }, 0.5)
    tl.from(q('.s1-flow'), { opacity: 0, duration: 0.5 }, 1.0)
    tl.from(q('.s1-bubble'), { scale: 0, transformOrigin: '50% 100%', stagger: 0.12, duration: 0.35, ease: 'back.out(2.4)' }, 1.15)
    tl.from(q('.s1-r-obj'), { y: -34, stagger: 0.07, duration: 0.75, ease: 'power2.out' }, 0.85)
    tl.from(q('.s1-pile'), { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.25, duration: 1, ease: 'power2.inOut' }, 1.3)
    tl.from(q('.s1-clock'), { scale: 0, transformOrigin: '50% 100%', stagger: 0.42, duration: 0.5, ease: 'back.out(2.2)' }, 1.8)
    tl.from(q('.s1-tag'), { opacity: 0, y: 10, stagger: 0.08, duration: 0.4 }, 1.5)
    tl.from(q('.s1-time'), { opacity: 0, y: 16, scale: 0.9, stagger: 0.55, duration: 0.6, ease: 'back.out(1.6)' }, 2.2)
    tl.from(q('.s1-run-l'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.35, ease: 'power2.out' }, 2.4)
    tl.from(q('.s1-run-r'), { scaleX: 0, transformOrigin: '0% 50%', duration: 2.6, ease: 'none' }, 2.9)
    tl.from(q('.s1-medal'), { scale: 0, rotate: -40, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2)' }, 0.9)
    tl.from(q('.s1-extra'), { y: -24, stagger: 0.08, duration: 0.6, ease: 'power2.out' }, 1.2)
    tl.from(q('.s1-stamp'), { scale: 1.8, opacity: 0, transformOrigin: '50% 50%', stagger: 0.3, duration: 0.3, ease: 'power3.in' }, 2.4)
  }

  const l = (x: number, y: number, z = 0) => sp(L, x, y, z, K)
  const r = (x: number, y: number, z = 0) => sp(R, x, y, z, K)

  return (
    <Slide index={0} build={build} label="Section 1: the contradiction">
      <Head n="01" kicker="The contradiction"
        lines={['Information travels in seconds.', <><span className="mu">Decisions still take </span><span className="hl">weeks.</span></>]}
        desc="Technology has transformed how quickly businesses exchange information. Yet evaluating suppliers still requires interpreting documents, verifying requirements and coordinating decisions."
        keys={[{ tone: 'mint', label: 'Instant digital operations', at: 0.95 }, { tone: 'coral', label: 'Procurement delays', at: 1.8 }, { tone: 'amber', label: 'Pending decisions', at: 1.5 }]} />
      <Art w={W} h={H} label="Left: instant payments, AI processing and messaging connected by fast data streams. Right: a procurement office with stacks of tender documents, a queue of pending approvals and clocks." gridOrigin={[800, 425]}
        html={<>
          <Tag className="s1-tag" x={l(-20, 150).x - 70} y={l(-20, 150).y + 6} tone="mint" dot>instant payment</Tag>
          <Tag className="s1-tag" x={l(-10, -10, 96).x} y={l(-10, -10, 96).y - 26} tone="violet" dot>AI processing</Tag>
          <Tag className="s1-tag" x={l(150, 20).x + 34} y={l(150, 20).y + 10} tone="blue" dot>messages</Tag>
          <Tag className="s1-tag" x={r(70, -110, 150).x + 30} y={r(70, -110, 150).y - 24} tone="paper" dot>tender documents</Tag>
          <Tag className="s1-tag" x={r(-60, 170).x - 40} y={r(-60, 170).y + 8} tone="amber" dot>pending approvals</Tag>
          <Tag className="s1-tag" x={r(-100, -95, 172).x} y={r(-100, -95, 172).y - 12} tone="paper">procurement</Tag>
          <Tag className="s1-time m-time" x={L.x - 236} y={666} tone="ink" size={1.45}>seconds</Tag>
          <Tag className="s1-time m-time" x={R.x - 236} y={666} tone="coralsolid" size={1.45}>weeks</Tag>
        </>}
        deco={<>
          <Glow x={L.x} y={L.y + 40} rx={470} color={palette.blue} opacity={0.2} breathe />
          <Glow x={L.x - 20} y={L.y - 40} rx={220} color={palette.mint} opacity={0.14} />
          <Glow x={R.x} y={R.y + 40} rx={470} color="#E39A72" opacity={0.14} />
          <Blueprint c={{ x: L.x, y: L.y + 12 }} w={S * 2 * K + 70} double opacity={0.3} />
          <Blueprint c={{ x: R.x, y: R.y + 12 }} w={S * 2 * K + 70} double opacity={0.3} />
          <Mark x={56} y={58} code="LIVE · 00:02" />
          <Mark x={1440} y={652} code="DAY 21" />
          <Mark x={56} y={560} />
          <Mark x={1548} y={70} />
          <Trail d={HANDOVER} color={palette.blue} opacity={0.55} arrow slow />
        </>}>
        {/* time axis between the two worlds */}
        <path d="M800 140 V610" stroke={INK} strokeWidth={1.2} strokeDasharray="2 6" opacity={0.4} />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i % 4 === 0 ? 792 : 796} ${150 + i * 38} H${i % 4 === 0 ? 808 : 804}`} stroke={INK} strokeWidth={1} opacity={0.35} />)}
        <g transform="translate(800 392)"><g className="s1-medal"><Hourglass /></g></g>
        {/* opposing tempo either side of the hourglass */}
        {[0, 1, 2].map((i) => <g key={`f${i}`} transform={`translate(${712 + i * 14} 392)`}><path className="m-chev is-fast ambient-css" style={{ animationDelay: `${i * 0.12}s` }} d="M-4 -7 L4 0 L-4 7" fill="none" stroke={palette.blue} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></g>)}
        {[0, 1, 2].map((i) => <g key={`s${i}`} transform={`translate(${860 + i * 14} 392)`}><path className="m-chev is-slow ambient-css" style={{ animationDelay: `${i * 1.1}s` }} d="M-4 -7 L4 0 L-4 7" fill="none" stroke={palette.red} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></g>)}
        <Rings x={800} y={392} r={40} color={palette.amber} opacity={0.5} />
        <Ruler x0={L.x - 150} x1={L.x + 230} y={666} ticks={['0 s', '1 s', '2 s']} fill={1} color={palette.mint} className="s1-run-l" />
        <Ruler x0={R.x - 150} x1={R.x + 230} y={666} ticks={['wk 1', 'wk 2', 'wk 3', 'wk 4', 'wk 5', 'wk 6']} fill={0.84} color={palette.coral} className="s1-run-r" />
        <Packet path={HANDOVER} kind="doc" dur={6} scale={0.9} />
        <Packet path={HANDOVER} kind="record" dur={6} delay={3} scale={0.9} />
        {/* drifting micro-badges: the fast world is busy and light */}
        <Chip x={140} y={196} text="AI" tone="#E7E2FA" dot={palette.violet} />
        <Chip x={292} y={118} text="API" tone="#D5EFE5" dot={palette.mint} delay={1.2} />
        <Chip x={560} y={102} text="msg" tone="#DCE5FB" dot={palette.blue} delay={2.1} />
        <Chip x={690} y={300} text="sync" delay={0.6} />
        {/* the slow world carries open items */}
        <Chip x={1370} y={112} text="pending" tone="#FCEBC4" dot={palette.amber} delay={0.8} />
        <Chip x={1520} y={196} text="v3" delay={1.8} />
        <Chip x={1488} y={300} text="sign-off ?" tone="#FCEBC4" dot={palette.amber} delay={2.6} />

        {/* ── Left: the fast world ─────────────────────────────────── */}
        <g transform={`translate(${L.x} ${L.y}) scale(${K})`}>
          <g className="s1-island">
            <Shadow x={-S} y={-S} w={S * 2} d={S * 2} spread={12} opacity={0.16} round />
            <Plate x={-S} y={-S} w={S * 2} d={S * 2} h={Z} r={26} t="#DCE5FB" />
            <Footprint x={-S + 18} y={-S + 18} z={Z} w={S * 2 - 36} d={S * 2 - 36} r={18} dash="4 7" opacity={0.35} />
          </g>
          <g className="s1-flow">
            {fast.map((d, i) => <Flow key={i} d={d} state="active" color={palette.mint} arrow="none" width={2.4} />)}
            {/* bright streaks: the fast world moves quickly */}
            {fast.map((d, i) => <path key={`s${i}`} className="amb-run ambient-css" style={{ '--dur': `${0.7 + i * 0.08}s`, animationDelay: `${-i * 0.2}s` } as CSSProperties} d={d} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeDasharray="10 278" />)}
          </g>
          <At c={O} x={-130} y={-110} z={Z} className="s1-l-obj"><ServerRack h={104} /></At>
          <At c={O} x={-130} y={-62} z={Z} className="s1-l-obj"><ServerRack h={92} ledColor={palette.blue} /></At>
          <At c={O} x={-130} y={-14} z={Z} className="s1-l-obj"><ServerRack h={80} /></At>
          <At c={O} x={-130} y={34} z={Z} className="s1-l-obj"><ServerRack h={66} ledColor={palette.blue} /></At>
          <At c={O} x={110} y={-130} z={Z} className="s1-l-obj"><Antenna h={116} /></At>
          <At c={O} x={0} y={-10} z={Z} className="s1-l-obj"><AiCore /></At>
          <At c={O} x={110} y={20} z={Z} s={1.35} className="s1-l-obj">
            <Laptop screen={<g><rect x={4} y={4} width={22} height={6} rx={3} fill="#fff" /><rect x={20} y={12} width={22} height={6} rx={3} fill={palette.mint} /><circle className="led ambient-css" cx={8} cy={23} r={1.6} fill="#fff" /><circle className="led ambient-css" style={{ animationDelay: '.2s' }} cx={13} cy={23} r={1.6} fill="#fff" /><circle className="led ambient-css" style={{ animationDelay: '.4s' }} cx={18} cy={23} r={1.6} fill="#fff" /></g>} />
          </At>
          <At c={O} x={-30} y={118} z={Z} className="s1-l-obj"><PayPhone /></At>
          <At c={O} x={60} y={135} z={Z} className="s1-l-obj"><Person shirt={palette.coral} carry="phone" pose="walk" skin={1} /></At>
          <At c={O} x={150} y={80} z={Z} className="s1-l-obj"><Person shirt={palette.mint} skin={2} facing="right" pose="point" /></At>
          <At c={O} x={120} y={110} z={Z} className="s1-l-obj"><Person shirt={palette.violet} skin={3} pose="walk" facing="right" carry="phone" /></At>
          <g transform={`translate(${sp(O, 0, -10, Z).x} ${sp(O, 0, -10, Z).y})`}><Rings x={0} y={0} r={62} color={palette.violet} opacity={0.6} /></g>
          {[[-40, -60, 150], [36, -70, 168], [70, -10, 140]].map(([x, y, z], i) => (
            <At key={i} c={O} x={x} y={y} z={z}><g className="m-float ambient-css" style={{ animationDelay: `${i * 0.9}s` }}><Prism x={-5} y={-5} w={10} d={10} h={10} t={[palette.violet, palette.blue, palette.mint][i]} sw={1.3} /></g></At>
          ))}
          {/* speed lines behind the walker */}
          <At c={O} x={60} y={135} z={Z + 22}><g opacity={0.5}>{[0, 6, 12].map((dy) => <path key={dy} d={`M${-30 - dy} ${-10 + dy} H${-14 - dy / 2}`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" />)}</g></At>
          {/* floating confirmations */}
          <At c={O} x={-30} y={118} z={150}><g className="s1-bubble"><Bubble text="₹ paid" fill={palette.mint} /></g></At>
          <At c={O} x={110} y={20} z={96}><g className="s1-bubble"><Bubble text="sent" /></g></At>
          <At c={O} x={160} y={80} z={70}><g className="s1-bubble"><Bubble text="read" fill="#DCE5FB" /></g></At>
          {fast.map((d, i) => (
            <g key={i}>
              <Packet path={d} kind={(['vector', 'record', 'coin', 'text', 'audio', 'record'] as const)[i]} dur={1.05 + i * 0.1} scale={0.85} />
              <Packet path={d} kind={(['vector', 'record', 'coin', 'text', 'audio', 'record'] as const)[i]} dur={1.05 + i * 0.1} delay={0.52} scale={0.85} />
            </g>
          ))}
        </g>

        {/* ── Right: the slow world ────────────────────────────────── */}
        <g transform={`translate(${R.x} ${R.y}) scale(${K})`}>
          <g className="s1-island">
            <Shadow x={-S} y={-S} w={S * 2} d={S * 2} spread={12} opacity={0.16} round />
            <Plate x={-S} y={-S} w={S * 2} d={S * 2} h={Z} r={26} t="#EFE3D3" />
            <Footprint x={-S + 14} y={104} z={Z} w={S * 2 - 28} d={36} r={12} dash="8 6" opacity={0.5} />
          </g>
          <At c={O} x={-100} y={-95} z={Z} className="s1-r-obj"><Building w={100} d={84} h={150} t="#E4D9CA" accent={palette.slate} floors={6} lit={[1, 12, 21, 32, 40]} /></At>
          <At c={O} x={60} y={-110} z={Z} className="s1-r-obj">
            <Shadow x={-50} y={-24} w={100} d={48} spread={4} />
            <Prism x={-50} y={-24} w={100} d={48} h={26} t="#E9DCCB" />
          </At>
          {[[-28, 11, palette.blue], [4, 8, palette.amber], [34, 14, palette.coral]].map(([dx, n, acc], i) => (
            <At key={i} c={O} x={60 + (dx as number)} y={-110} z={Z + 26}><g className="s1-pile"><PaperPile n={n as number} w={26} d={34} accent={acc as string} /></g></At>
          ))}
          <At c={O} x={60} y={-60} z={Z} className="s1-r-obj"><Person shirt={palette.slate} skin={3} facing="right" carry="doc" /></At>
          {/* second desk with another reviewer */}
          <At c={O} x={-20} y={20} z={Z} className="s1-r-obj">
            <Shadow x={-36} y={-22} w={72} d={44} spread={4} />
            <Prism x={-36} y={-22} w={72} d={44} h={24} t="#E9DCCB" />
          </At>
          <At c={O} x={-34} y={20} z={Z + 24}><g className="s1-pile"><PaperPile n={9} w={24} d={30} accent={palette.blue} /></g></At>
          <At c={O} x={-4} y={20} z={Z + 24}><g className="s1-pile"><PaperPile n={6} w={24} d={30} accent={palette.amber} /></g></At>
          <At c={O} x={-20} y={60} z={Z} className="s1-r-obj"><Person shirt={palette.blue} skin={0} facing="left" /></At>
          <At c={O} x={120} y={-10} z={Z} className="s1-r-obj"><Calendar /></At>
          <Flow d={queue} state="idle" arrow="end" width={1.6} />
          {[-120, -70, -20, 30, 80].map((x, i) => (
            <At key={x} c={O} x={x} y={122} z={Z} s={0.5} className="s1-r-obj"><g className="m-creep ambient-css" style={{ animationDelay: `${-i * 0.4}s` }}><PdfQuote sheets={2 + (i % 2)} /></g></At>
          ))}
          <At c={O} x={140} y={104} z={Z} className="s1-r-obj"><Person shirt={palette.amber} skin={1} facing="left" carry="doc" /></At>
          <Packet path={queue} kind="doc" dur={16} scale={0.9} />
          {[-70, 30].map((x, i) => { const p = sp(O, x, 122, Z + 16); return <g key={x} transform={`translate(${p.x} ${p.y})`}><g className="s1-stamp"><Stamp x={0} y={-6} text={i ? 'ON HOLD' : 'PENDING'} color={i ? palette.coral : '#C99A3A'} rot={-14} size={8} /></g></g> })}
          <At c={O} x={-150} y={-12} z={Z} className="s1-extra"><Cabinet /></At>
          <At c={O} x={-150} y={30} z={Z} className="s1-extra"><Cabinet /></At>
          <At c={O} x={10} y={70} z={Z}><g className="s1-pile"><PaperPile n={5} w={24} d={30} accent={palette.coral} /></g></At>
          <At c={O} x={100} y={-60} z={Z}><g className="s1-pile"><PaperPile n={7} w={24} d={30} accent={palette.blue} /></g></At>
          <At c={O} x={150} y={-150} z={Z}><g className="s1-clock"><Clock r={15} /></g></At>
          <At c={O} x={-60} y={150} z={Z}><g className="s1-clock"><Clock r={11} post={10} /></g></At>
          <At c={O} x={100} y={150} z={Z}><g className="s1-clock"><Clock r={11} ring={palette.coral} post={10} /></g></At>
          <At c={O} x={60} y={30} z={Z}><g className="s1-clock"><Clock r={17} ring={palette.coral} /></g></At>
          <At c={O} x={-150} y={70} z={Z}><g className="s1-clock"><Clock r={13} /></g></At>
        </g>
      </Art>
    </Slide>
  )
}
