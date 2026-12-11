/** Section 2: an illustrative conventional workflow across four departments. */
import { Flow, Packet, Token, PaperPile, PdfQuote, Spreadsheet, Phone, VoiceDevice, Workstation, palette, INK, type Role } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import { At, Bubble, Clock, Person, Room } from '../art/kit'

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
      if (i === 1 || i === 2) tl.from(q(`.s2-recheck-${i}`), { scale: 0, transformOrigin: '50% 100%', duration: 0.35, ease: 'back.out(2.4)' }, t + 0.1)
      tl.from(q(`.s2-clock-${i}`), { scale: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(2.2)' }, t + 0.35)
      tl.to(doc, { motionPath: { path: `#s2-conv-${i}` }, duration: 0.75, ease: 'power1.inOut' }, t + 0.45)
      t += 1.25
    })
    tl.from(q('.s2-approval-pile'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.5 }, t - 0.1)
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
    tl.from(q('.s2-loop'), { opacity: 0, duration: 0.4 }, t + 3.0)
  }

  return (
    <Slide index={1} build={build} label="Section 2: how procurement works today">
      <Head n="02" kicker="How procurement works today" lines={['Where does the time go?']} />
      <Art w={W} h={H} label="Quotations arrive as PDF, Excel, WhatsApp and voice. A document moves by hand through supplier verification, compliance, technical and financial evaluation, collecting re-checks and waiting time at every handoff, then waits for approval. A revised quotation travels back to the start."
        html={<>
          {inputs.map((i) => <Tag key={i.label} className="s2-tag" x={i.tag.x} y={i.tag.y} tone="paper">{i.label}</Tag>)}
          {rooms.map((r) => <Tag key={r.name} className="s2-tag" x={r.c.x} y={r.c.y + 112} tone="paper" dot>{r.name}</Tag>)}
          <Tag className="s2-tag" x={approval.c.x} y={approval.c.y + 96} tone="amber" dot>Approval</Tag>
          <Tag className="s2-wait" x={approval.c.x} y={approval.c.y - 176} tone="amber">awaiting sign-off</Tag>
          <Tag className="s2-revtag" x={(fin.x + sv.x) / 2} y={84} tone="coral" dot>revised quotation</Tag>
          <Tag className="s2-tag" x={20} y={700} tone="plain" align="left">Illustrative conventional workflow</Tag>
        </>}>
        {/* paths first, under the rooms */}
        <g className="s2-flows">
          <Flow d={intake} state="idle" width={2} />
          <path id="s2-intake" d={intake} fill="none" stroke="none" />
          {inputs.slice(0, 3).map((i, k) => <path key={k} d={`M${i.at.x + 40} ${i.at.y + 10} Q${(i.at.x + 330) / 2} ${i.at.y + 60} 330 470`} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="4 5" opacity={0.55} />)}
          {conveyors.map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke="#D9D1C5" strokeWidth={16} strokeLinecap="round" />
              <path d={d} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="1 9" strokeLinecap="round" opacity={0.6} />
              <Flow d={d} state="idle" width={1.6} />
              <path id={`s2-conv-${i}`} d={d} fill="none" stroke="none" />
            </g>
          ))}
          {arcs.map((d, i) => <Flow key={i} d={d} state="conditional" width={1.6} />)}
        </g>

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
