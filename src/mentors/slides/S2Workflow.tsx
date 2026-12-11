/** Section 2: an illustrative conventional workflow across four departments. */
import type { CSSProperties } from 'react'
import { Flow, Packet, Token, PaperPile, PdfQuote, Spreadsheet, Phone, VoiceDevice, Workstation, palette, INK, type Role } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import { At, Bubble, Cabinet, Clock, Person, Room } from '../art/kit'
import { Blueprint, Chip, Glow, Mark, Stamp } from '../art/deco'

const W = 1600, H = 720
const O = { x: 0, y: 0 }

const rooms: { name: string; role: Role; c: { x: number; y: number }; pile: number; shirt: string }[] = [
  { name: 'Supplier verification', role: 'validation', c: { x: 470, y: 350 }, pile: 4, shirt: palette.blue },
  { name: 'Compliance', role: 'rfi', c: { x: 718, y: 410 }, pile: 6, shirt: palette.mint },
  { name: 'Technical evaluation', role: 'technical', c: { x: 966, y: 350 }, pile: 5, shirt: palette.violet },
  { name: 'Financial evaluation', role: 'financial', c: { x: 1214, y: 410 }, pile: 7, shirt: palette.coral },
]
const approval = { c: { x: 1430, y: 340 } }

const f = (v: number) => v.toFixed(1)
// Ground conveyor between consecutive stations (front edges).
const conv = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const s = { x: a.x + 56, y: a.y + 40 }, e = { x: b.x - 56, y: b.y + 40 }
  return `M${f(s.x)} ${f(s.y)} C${f(s.x + 60)} ${f(s.y + 40)}, ${f(e.x - 60)} ${f(e.y + 40)}, ${f(e.x)} ${f(e.y)}`
}
// Digital pathway (email / chat) arching between rooms.
const arc = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const s = { x: a.x + 30, y: a.y - 92 }, e = { x: b.x - 30, y: b.y - 92 }
  const top = Math.min(s.y, e.y) - 56
  return `M${f(s.x)} ${f(s.y)} C${f(s.x + 40)} ${f(top)}, ${f(e.x - 40)} ${f(top)}, ${f(e.x)} ${f(e.y)}`
}
const stops = [...rooms.map((r) => r.c), approval.c]
const conveyors = stops.slice(1).map((c, i) => conv(stops[i], c))
const arcs = rooms.slice(1).map((r, i) => arc(rooms[i].c, r.c))
const intake = `M${f(330)} ${f(470)} C${f(380)} ${f(470)}, ${f(400)} ${f(400)}, ${f(rooms[0].c.x - 56)} ${f(rooms[0].c.y + 40)}`
const fin = rooms[3].c, sv = rooms[0].c
const feedback = `M${f(fin.x - 10)} ${f(fin.y - 130)} C${f(fin.x - 160)} ${f(60)}, ${f(sv.x + 160)} ${f(60)}, ${f(sv.x + 10)} ${f(sv.y - 120)}`
const handoffs = stops.slice(1).map((c, i) => ({ x: (stops[i].x + c.x) / 2, y: (stops[i].y + c.y) / 2 + 66 }))

const inputs = [
  { label: 'PDF', at: { x: 150, y: 300 }, tag: { x: 150, y: 236 } },
  { label: 'Excel', at: { x: 280, y: 330 }, tag: { x: 296, y: 270 } },
  { label: 'WhatsApp', at: { x: 120, y: 470 }, tag: { x: 120, y: 552 } },
  { label: 'Voice', at: { x: 270, y: 520 }, tag: { x: 284, y: 590 } },
]

// Work vs waiting strip (illustrative proportions, not measured data).
const STRIP = { x0: 372, x1: 1548, y: 588, gap: 24 }
const SEG = (STRIP.x1 - STRIP.x0) / 5
const WORK = 0.24

function Strip() {
  return (
    <g>
      <defs>
        <pattern id="s2-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="#F9E3B4" /><rect width="3.2" height="7" fill={palette.amber} />
        </pattern>
      </defs>
      {[0, 1].map((row) => (
        <g key={row}>
          <rect x={STRIP.x0} y={STRIP.y + row * STRIP.gap - 6} width={STRIP.x1 - STRIP.x0} height={12} rx={6} fill="#fff" stroke={INK} strokeWidth={1.1} opacity={0.75} />
          <text x={STRIP.x0 - 12} y={STRIP.y + row * STRIP.gap + 4} textAnchor="end" className="iso-mono" fontSize={11} fontWeight={700} fill={row ? palette.coral : INK}>{row ? 'v2' : 'v1'}</text>
        </g>
      ))}
      {Array.from({ length: 5 }, (_, i) => {
        const x = STRIP.x0 + i * SEG
        return (
          <g key={i}>
            <g className={`s2-work-${i}`}><rect x={x + 3} y={STRIP.y - 5} width={SEG * WORK} height={10} rx={5} fill={INK} /></g>
            {i < 4 && <g className={`s2-wait-${i}`}><rect x={x + 3 + SEG * WORK + 3} y={STRIP.y - 5} width={SEG * (1 - WORK) - 9} height={10} rx={5} fill="url(#s2-hatch)" stroke={INK} strokeWidth={1} /></g>}
            {i > 0 && <path d={`M${x} ${STRIP.y - 12} V${STRIP.y + STRIP.gap + 12}`} stroke={INK} strokeWidth={1} strokeDasharray="2 3" opacity={0.35} />}
            {i > 0 && <text x={x} y={STRIP.y + STRIP.gap + 26} textAnchor="middle" className="iso-mono" fontSize={9.5} fill={INK} opacity={0.45} letterSpacing="0.1em">{`HANDOFF ${i}`}</text>}
          </g>
        )
      })}
      <g className="s2-v2"><rect x={STRIP.x0 + 3} y={STRIP.y + STRIP.gap - 5} width={SEG * WORK} height={10} rx={5} fill={palette.coral} stroke={INK} strokeWidth={1} /></g>
      <g className="s2-v2"><rect x={STRIP.x0 + 3 + SEG * WORK + 3} y={STRIP.y + STRIP.gap - 5} width={SEG * 0.5} height={10} rx={5} fill="url(#s2-hatch)" stroke={INK} strokeWidth={1} /></g>
    </g>
  )
}

export function S2Workflow() {
  const build: Build = (tl, q) => {
    tl.from(q('.s2-room'), { y: 60, stagger: 0.1, duration: 0.8, ease: 'power3.out' }, 0.1)
    tl.from(q('.s2-in'), { y: -50, stagger: 0.08, duration: 0.6, ease: 'back.out(1.7)' }, 0.4)
    tl.from(q('.s2-flows'), { opacity: 0, duration: 0.6 }, 0.8)
    tl.from(q('.s2-tag'), { opacity: 0, y: 8, stagger: 0.05, duration: 0.35 }, 0.9)

    const doc = q('.s2-doc')
    tl.to(doc, { opacity: 1, duration: 0.2 }, 1.2)
    tl.to(doc, { motionPath: { path: '#s2-intake' }, duration: 0.7, ease: 'power1.inOut' }, 1.2)
    let t = 2.0
    conveyors.forEach((_d, i) => {
      tl.from(q(`.s2-pile-${i}`), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'power2.out' }, t)
      tl.from(q(`.s2-work-${i}`), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.3, ease: 'none' }, t)
      tl.from(q(`.s2-wait-${i}`), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.9, ease: 'none' }, t + 0.32)
      if (i === 1 || i === 2) tl.from(q(`.s2-recheck-${i}`), { scale: 0, transformOrigin: '50% 100%', duration: 0.35, ease: 'back.out(2.4)' }, t + 0.1)
      tl.from(q(`.s2-clock-${i}`), { scale: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(2.2)' }, t + 0.35)
      tl.to(doc, { motionPath: { path: `#s2-conv-${i}` }, duration: 0.75, ease: 'power1.inOut' }, t + 0.45)
      t += 1.25
    })
    tl.from(q('.s2-approval-pile'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.5 }, t - 0.1)
    tl.from(q('.s2-work-4'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.3, ease: 'none' }, t)
    tl.from(q('.s2-wait'), { opacity: 0, y: 10, duration: 0.4 }, t)

    // A revised quotation goes back to the start.
    const rev = q('.s2-rev')
    t += 0.4
    tl.from(q('.s2-feedback'), { opacity: 0, duration: 0.5 }, t)
    tl.to(rev, { opacity: 1, duration: 0.2 }, t + 0.2)
    tl.to(rev, { motionPath: { path: '#s2-feedback' }, duration: 1.8, ease: 'power1.inOut' }, t + 0.2)
    tl.from(q('.s2-revtag'), { opacity: 0, y: 10, duration: 0.4 }, t + 0.5)
    tl.to(rev, { motionPath: { path: '#s2-conv-0' }, duration: 0.9, ease: 'power1.inOut' }, t + 2.1)
    tl.from(q('.s2-again'), { scale: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(2.2)' }, t + 2.3)
    tl.from(q('.s2-v2'), { scaleX: 0, transformOrigin: '0% 50%', stagger: 0.3, duration: 0.5, ease: 'none' }, t + 2.1)
    tl.from(q('.s2-legend'), { opacity: 0, y: 8, duration: 0.4 }, 1.4)
    tl.from(q('.s2-loop'), { opacity: 0, duration: 0.4 }, t + 3.0)
  }

  return (
    <Slide index={1} build={build} label="Section 2: how procurement works today">
      <Head n="02" kicker="The existing system"
        lines={['One quotation.', <><span className="mu">Multiple departments. </span><span className="hl">Repeated work.</span></>]}
        desc="Supplier verification, compliance, technical evaluation and finance often work across fragmented documents and repeated handoffs."
        keys={[{ tone: 'blue', label: 'Information flow', at: 0.8 }, { tone: 'amber', label: 'Departmental review', at: 2.1 }, { tone: 'coral', label: 'Delays and rework', at: 7.6 }]} />
      <Art w={W} h={H} label="Quotations arrive as PDF, Excel, WhatsApp and voice. A document moves by hand through supplier verification, compliance, technical and financial evaluation, collecting re-checks and waiting time at every handoff, then waits for approval. A revised quotation travels back to the start."
        html={<>
          {inputs.map((i) => <Tag key={i.label} className="s2-tag" x={i.tag.x} y={i.tag.y} tone="paper">{i.label}</Tag>)}
          {rooms.map((r) => <Tag key={r.name} className="s2-tag" x={r.c.x} y={r.c.y + 112} tone="paper" dot>{r.name}</Tag>)}
          <Tag className="s2-tag" x={approval.c.x} y={approval.c.y + 96} tone="amber" dot>Approval</Tag>
          <Tag className="s2-wait" x={approval.c.x} y={approval.c.y - 176} tone="amber">awaiting sign-off</Tag>
          <Tag className="s2-revtag" x={(fin.x + sv.x) / 2} y={84} tone="coral" dot>revised quotation</Tag>
          <Tag className="s2-tag" x={20} y={700} tone="plain" align="left">Illustrative conventional workflow</Tag>
          <span className="m-legend s2-legend" style={{ '--x': 1548, '--y': 664 } as CSSProperties}>
            <span><i className="sw work" />work</span>
            <span><i className="sw wait" />waiting</span>
          </span>
        </>}
        deco={<>
          <Glow x={980} y={380} rx={720} ry={300} color="#E39A72" opacity={0.12} breathe />
          {stops.map((c, i) => <Blueprint key={i} c={{ x: c.x, y: c.y + 4 }} w={i === 4 ? 150 : 172} opacity={0.26} />)}
          <Blueprint c={{ x: 200, y: 420 }} w={250} opacity={0.22} double />
          <Mark x={36} y={60} code="INTAKE" />
          <Mark x={1480} y={60} code="SIGN-OFF" />
          <Mark x={36} y={540} />
        </>}>
        <Strip />
        {/* paths first, under the rooms */}
        <g className="s2-flows">
          <Flow d={intake} state="active" color={palette.blue} width={2} />
          <path id="s2-intake" d={intake} fill="none" stroke="none" />
          {inputs.slice(0, 3).map((i, k) => <path key={k} d={`M${i.at.x + 40} ${i.at.y + 10} Q${(i.at.x + 330) / 2} ${i.at.y + 60} 330 470`} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="4 5" opacity={0.55} />)}
          {conveyors.map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke="#D9D1C5" strokeWidth={16} strokeLinecap="round" />
              <path d={d} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="1 9" strokeLinecap="round" opacity={0.6} />
              <Flow d={d} state="active" color={palette.blue} width={1.6} />
              <path id={`s2-conv-${i}`} d={d} fill="none" stroke="none" />
            </g>
          ))}
          {arcs.map((d, i) => <Flow key={i} d={d} state="feedback" color={palette.blue} width={1.6} />)}
        </g>
        {arcs.map((d, i) => <Packet key={i} path={d} kind="text" dur={3.6} delay={i * 1.1} scale={0.85} />)}

        {/* inputs */}
        <At c={inputs[0].at} className="s2-in" s={0.8}><PdfQuote /></At>
        <At c={{ x: 210, y: 380 }} className="s2-in" s={0.55}><PdfQuote sheets={1} /></At>
        <At c={inputs[1].at} className="s2-in" s={0.72}><Spreadsheet /></At>
        <At c={inputs[2].at} className="s2-in" s={0.72}><Phone /></At>
        <At c={inputs[3].at} className="s2-in" s={0.7}><VoiceDevice /></At>
        <At c={{ x: 60, y: 380 }} className="s2-in" s={0.5}><PdfQuote sheets={2} /></At>

        {/* departments */}
        {rooms.map((r, i) => (
          <g key={r.name} transform={`translate(${r.c.x} ${r.c.y})`}>
            <g className="s2-room">
              <Room w={130} d={130} wall={42}>
                <At c={O} x={-44} y={-44} z={8}><g className={`s2-pile-${i}`}><PaperPile n={r.pile} w={24} d={30} accent={i % 2 ? palette.amber : palette.blue} /></g></At>
                <At c={O} x={12} y={8} z={8} s={0.78}><Workstation role={r.role} human /></At>
                <At c={O} x={46} y={46} z={8}><Person shirt={r.shirt} skin={i} facing={i % 2 ? 'right' : 'left'} pose={i === 2 ? 'point' : 'stand'} /></At>
              </Room>
            </g>
          </g>
        ))}
        {/* approval desk */}
        <g transform={`translate(${approval.c.x} ${approval.c.y})`}>
          <g className="s2-room">
            <Room w={110} d={110} wall={42} t="#FBEFD2">
              <At c={O} x={-34} y={-34} z={8}><g className="s2-approval-pile"><PaperPile n={12} w={24} d={30} accent={palette.amber} /></g></At>
              <At c={O} x={10} y={8} z={8} s={0.7}><Workstation role="approval" human /></At>
            </Room>
          </g>
        </g>

        {/* couriers carrying paper between departments */}
        {[0, 2].map((i) => <At key={i} c={{ x: (stops[i].x + stops[i + 1].x) / 2 - 18, y: (stops[i].y + stops[i + 1].y) / 2 + 74 }} className="s2-room"><Person shirt={palette.slate} skin={i + 1} pose="walk" facing="right" carry="doc" /></At>)}
        <At c={{ x: approval.c.x + 92, y: approval.c.y + 48 }} className="s2-room"><Cabinet /></At>
        <At c={{ x: approval.c.x - 4, y: approval.c.y - 70 }}><g className="s2-wait"><Stamp x={0} y={0} text="PENDING" size={9} rot={-12} /></g></At>
        {/* status chips */}
        <Chip x={rooms[2].c.x + 96} y={rooms[2].c.y - 118} text="review" tone="#FCEBC4" dot={palette.amber} delay={0.4} />
        <Chip x={rooms[3].c.x + 70} y={rooms[3].c.y - 160} text="resend" tone="#FCD9CF" dot={palette.coral} delay={1.3} />
        <Chip x={rooms[1].c.x + 88} y={rooms[1].c.y - 128} text="pending" tone="#FCEBC4" dot={palette.amber} delay={2.1} />
        {/* duplicated files: the same quotation copied into every department */}
        {[1, 3].map((i) => (
          <g key={i} transform={`translate(${rooms[i].c.x - 92} ${rooms[i].c.y - 40})`} opacity={0.75}>
            {[0, 1, 2].map((k) => <g key={k} transform={`translate(${k * 7} ${-k * 6})`}><g className="m-float ambient-css" style={{ animationDelay: `${k * 0.5 + i}s` }}><Token kind="doc" color={palette.blue} /></g></g>)}
          </g>
        ))}
        {/* queue markers at sign-off */}
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${approval.c.x + 72 + k * 20} ${approval.c.y + 84 + k * 11})`}>
            <circle r={8} fill={INK} transform="translate(1.2 1.2)" /><circle r={8} fill={k ? '#fff' : palette.amber} stroke={INK} strokeWidth={1.3} />
            <text y={3.4} textAnchor="middle" className="iso-mono" fontSize={9} fontWeight={700} fill={INK}>{k + 1}</text>
          </g>
        ))}
        {/* re-checks, clocks */}
        {[1, 2].map((i) => (
          <At key={i} c={rooms[i].c} x={-30} y={-30} z={110}><g className={`s2-recheck-${i}`}><Bubble text="re-check" fill={palette.amber} /></g></At>
        ))}
        {handoffs.map((h, i) => <At key={i} c={h}><g className={`s2-clock-${i}`}><Clock r={13} ring={i === 3 ? palette.coral : palette.amber} post={8} /></g></At>)}
        <At c={approval.c} x={40} y={-40} z={120}><g className="s2-wait"><Clock r={16} ring={palette.red} post={0} /></g></At>
        <At c={rooms[0].c} x={-30} y={-30} z={110}><g className="s2-again"><Bubble text="again" fill="#FCD9CF" /></g></At>

        {/* revised quotation loop */}
        <g className="s2-feedback">
          <Flow d={feedback} state="feedback" color={palette.coral} width={2.2} />
          <path id="s2-feedback" d={feedback} fill="none" stroke="none" />
        </g>
        <g className="s2-loop"><Packet path={feedback} kind="doc" color={palette.coral} dur={3.4} scale={1.2} /></g>

        {/* moving documents (positioned by the timeline) */}
        <g className="s2-doc" opacity={0}><g transform="scale(1.45)"><Token kind="doc" color={palette.blue} /></g></g>
        <g className="s2-rev" opacity={0}>
          <g transform="scale(1.6)"><Token kind="doc" color={palette.coral} /></g>
          <g transform="translate(14 -20)"><rect x={0} y={-8} width={22} height={15} rx={5} fill={palette.coral} stroke={INK} strokeWidth={1.4} /><text x={11} y={3} textAnchor="middle" className="iso-mono" fontSize={10} fontWeight={700} fill="#fff">v2</text></g>
        </g>
      </Art>
    </Slide>
  )
}
