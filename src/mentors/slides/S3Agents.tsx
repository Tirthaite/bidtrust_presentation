/** Section 3: the departments become a connected agentic system. */
import { Flow, Packet, Cyl, Token, PdfQuote, Spreadsheet, Phone, VoiceDevice, Workstation, SuperlinkedEngine, SupervisorTower, ApprovalConsole, ENGINE_PORTS, curveD, palette, type Role } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import type { CSSProperties } from 'react'
import { AgentPad, At, Lamp, Person, Room } from '../art/kit'
import { Glow, Mark, Rings } from '../art/deco'

const W = 1600, H = 720
const O = { x: 0, y: 0 }
const AS = 0.9 // agent scale

type Pt = { x: number; y: number }
const agents: { id: string; name: string; role: Role; c: Pt; from: Pt }[] = [
  { id: 'val', name: 'Supplier Validation Agent', role: 'validation', c: { x: 615, y: 425 }, from: { x: 470, y: 350 } },
  { id: 'rfi', name: 'RFI & Compliance Agent', role: 'rfi', c: { x: 895, y: 246 }, from: { x: 718, y: 410 } },
  { id: 'tech', name: 'Technical Agent', role: 'technical', c: { x: 895, y: 420 }, from: { x: 966, y: 350 } },
  { id: 'fin', name: 'Financial Agent', role: 'financial', c: { x: 895, y: 594 }, from: { x: 1214, y: 410 } },
]
const [VAL, RFI, TECH, FIN] = agents
const ENG = { x: 365, y: 430 }, ES = 0.6
const TOWER = { x: 1275, y: 410 }
const APPR = { x: 1475, y: 455 }
const inputs = [
  { k: 'pdf', at: { x: 110, y: 290 } },
  { k: 'xls', at: { x: 200, y: 345 } },
  { k: 'wa', at: { x: 92, y: 450 } },
  { k: 'voice', at: { x: 190, y: 530 } },
]

const inPort = { x: ENG.x + ENGINE_PORTS.in.x * ES, y: ENG.y + ENGINE_PORTS.in.y * ES }
const outPort = { x: ENG.x + ENGINE_PORTS.out.x * ES, y: ENG.y + ENGINE_PORTS.out.y * ES }
const left = (c: Pt) => ({ x: c.x - 84, y: c.y + 6 })
const right = (c: Pt) => ({ x: c.x + 82, y: c.y + 6 })
const lamp = (c: Pt) => ({ x: c.x + 72.7 * AS, y: c.y - 38 * AS })

const P_IN = inputs.map((i) => curveD({ x: i.at.x + 30, y: i.at.y + 12 }, inPort, 0.55))
const P_EV = curveD(outPort, left(VAL.c), 0.5)
const P_PAR = [RFI, TECH, FIN].map((a) => curveD(right(VAL.c), left(a.c), 0.5))
const P_OUT = [RFI, TECH, FIN].map((a) => curveD(right(a.c), { x: TOWER.x - 70, y: TOWER.y + 8 }, 0.5))
const STORE = { x: 478, y: 625 }
const P_STORE = curveD({ x: ENG.x + 30, y: ENG.y + 70 }, { x: STORE.x - 30, y: STORE.y - 20 }, 0.5)
const P_APP = curveD({ x: TOWER.x + 66, y: TOWER.y + 10 }, { x: APPR.x - 74, y: APPR.y + 4 }, 0.5)

export function S3Agents() {
  const build: Build = (tl, q) => {
    // 1. Departments move into place and become agents.
    agents.forEach((a, i) => {
      tl.from(q(`.s3-move-${a.id}`), { x: a.from.x - a.c.x, y: a.from.y - a.c.y, duration: 1.15, ease: 'power3.inOut' }, 0.55 + i * 0.06)
    })
    tl.fromTo(q('.s3-human'), { opacity: 1 }, { opacity: 0, duration: 0.5, ease: 'none' }, 1.05)
    tl.fromTo(q('.s3-agent'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 1.05)
    tl.from(q('.s3-sys'), { y: -70, stagger: 0.1, duration: 0.7, ease: 'back.out(1.5)' }, 1.5)
    tl.from(q('.s3-in'), { y: -40, stagger: 0.06, duration: 0.5, ease: 'back.out(1.6)' }, 1.6)
    tl.from(q('.s3-flows'), { opacity: 0, duration: 0.6 }, 2.0)
    tl.from(q('.s3-name'), { opacity: 0, y: 8, stagger: 0.05, duration: 0.35 }, 2.0)
    tl.from(q('.s3-group'), { opacity: 0, scale: 0.92, transformOrigin: '50% 50%', duration: 0.7 }, 1.7)
    tl.from(q('.s3-store-disc'), { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.1, duration: 0.35, ease: 'back.out(2)' }, 2.2)
    tl.from(q('.s3-legend'), { opacity: 0, y: 8, duration: 0.4 }, 2.4)

    // 2. First evaluation: read once, validate, then evaluate in parallel.
    const L = (id: string) => q(`.s3-lamp-${id} circle:last-child`)
    tl.set(q('.s3-lamps circle:last-child'), { attr: { fill: '#FFFFFF' } }, 0)
    const tok = q('.s3-tok')
    tl.to(tok, { opacity: 1, duration: 0.15 }, 2.4)
    tl.to(tok, { motionPath: { path: '#s3-in-0' }, duration: 0.6, ease: 'power1.inOut' }, 2.4)
    tl.to(q('.s3-act-ev'), { opacity: 1, duration: 0.2 }, 2.9)
    tl.to(tok, { motionPath: { path: '#s3-ev' }, duration: 0.5, ease: 'power1.inOut' }, 3.0)
    tl.to(tok, { opacity: 0, duration: 0.15 }, 3.45)
    tl.to(L('val'), { attr: { fill: palette.coral }, duration: 0.15 }, 3.45)
    tl.to(L('val'), { attr: { fill: palette.mint }, duration: 0.15 }, 3.95)
    tl.to(q('.s3-act-par'), { opacity: 1, duration: 0.25 }, 4.0)
    tl.from(q('.s3-parallel'), { opacity: 0, y: 10, duration: 0.35 }, 4.05)
    ;['rfi', 'tech', 'fin'].forEach((id) => tl.to(L(id), { attr: { fill: palette.coral }, duration: 0.15 }, 4.15))
    ;['rfi', 'tech', 'fin'].forEach((id, i) => tl.to(L(id), { attr: { fill: palette.mint }, duration: 0.15 }, 4.95 + i * 0.12))
    tl.to(L('tower'), { attr: { fill: palette.coral }, duration: 0.15 }, 5.3)
    tl.to(L('tower'), { attr: { fill: palette.mint }, duration: 0.15 }, 5.65)
    tl.to(q('.s3-act-app'), { opacity: 1, duration: 0.25 }, 5.65)
    tl.to(q('.s3-act-par, .s3-act-ev'), { opacity: 0, duration: 0.3 }, 5.9)

    // 3. Price-only revision: only the Financial Agent runs again.
    const rev = q('.s3-rev')
    tl.to(rev, { opacity: 1, duration: 0.2 }, 6.2)
    tl.from(q('.s3-revtag'), { opacity: 0, y: 10, duration: 0.35 }, 6.2)
    tl.to(rev, { motionPath: { path: '#s3-in-0' }, duration: 0.6, ease: 'power1.inOut' }, 6.3)
    tl.to(rev, { motionPath: { path: '#s3-ev' }, duration: 0.5, ease: 'power1.inOut' }, 6.9)
    tl.to(rev, { motionPath: { path: '#s3-par-2' }, duration: 0.6, ease: 'power1.inOut' }, 7.4)
    tl.to(rev, { opacity: 0, duration: 0.15 }, 7.95)
    ;['val', 'rfi', 'tech'].forEach((id, i) => tl.to(L(id), { attr: { fill: palette.violet }, duration: 0.2 }, 7.45 + i * 0.1))
    tl.from(q('.s3-reused'), { opacity: 0, x: -10, stagger: 0.1, duration: 0.35 }, 7.45)
    tl.to(q('.s3-act-fin'), { opacity: 1, duration: 0.25 }, 7.5)
    tl.to(L('fin'), { attr: { fill: palette.coral }, duration: 0.15 }, 7.95)
    tl.from(q('.s3-rerun'), { opacity: 0, x: -10, duration: 0.35 }, 7.95)
    tl.to(L('fin'), { attr: { fill: palette.mint }, duration: 0.15 }, 8.7)
    tl.from(q('.s3-reuse-ring'), { opacity: 0, stagger: 0.1, duration: 0.4 }, 7.5)
    tl.from(q('.s3-fin-ring'), { opacity: 0, duration: 0.4 }, 7.95)
    tl.from(q('.s3-sync'), { opacity: 0, duration: 0.5 }, 9.2)
    tl.to(L('tower'), { attr: { fill: palette.coral }, duration: 0.12 }, 8.8)
    tl.to(L('tower'), { attr: { fill: palette.mint }, duration: 0.12 }, 9.1)
  }

  return (
    <Slide index={2} build={build} label="Section 3: introducing BidTrust AI">
      <Head n="03" kicker="The BidTrust approach"
        lines={[<span className="mu">Four departments.</span>, <>One <span className="hl">connected intelligence</span> system.</>]}
        desc="Extract information once, evaluate independent requirements in parallel, and reuse previous results when the underlying information remains unchanged."
        extraFirst keys={[{ tone: 'blue', label: 'Shared information', at: 2.0 }, { tone: 'violet', label: 'Specialised agents', at: 1.5 }, { tone: 'mint', label: 'Completed evaluation', at: 3.95 }, { tone: 'amber', label: 'Human approval', at: 1.7 }]}>
        <p className="m-sub"><span>Read once.</span><span>Evaluate together.</span><b>Reuse what hasn't changed.</b></p>
      </Head>
      <Art w={W} h={H} crop={[100, 712]} top label="Multimodal inputs are read once by a shared Superlinked extraction engine. The Supplier Validation Agent runs first, then the RFI and Compliance, Technical and Financial agents evaluate in parallel and report to a decision engine, which waits for human approval. A price-only revision re-runs only the Financial Agent and reuses the other three results."
        html={<>
          <Tag className="s3-name" x={150} y={612} tone="paper">Multimodal inputs</Tag>
          <Tag className="s3-name" x={ENG.x - 34} y={556} tone="coral" sub="Superlinked SIE">Shared extraction</Tag>
          <Tag className="s3-name" x={VAL.c.x} y={VAL.c.y + 94} tone="blue" dot>{VAL.name}</Tag>
          {[RFI, TECH, FIN].map((a) => <Tag key={a.id} className="s3-name" x={a.c.x + 100} y={a.c.y - 16} tone="blue" dot align="left">{a.name}</Tag>)}
          {[RFI, TECH].map((a) => <Tag key={a.id} className="s3-reused" x={a.c.x + 100} y={a.c.y + 26} tone="violet" align="left">reused</Tag>)}
          <Tag className="s3-reused" x={VAL.c.x} y={VAL.c.y + 134} tone="violet">reused</Tag>
          <Tag className="s3-rerun" x={FIN.c.x + 100} y={FIN.c.y + 26} tone="coral" align="left">re-evaluated</Tag>
          <Tag className="s3-parallel" x={836} y={150} tone="ink">parallel evaluation</Tag>
          <Tag className="s3-name" x={TOWER.x} y={TOWER.y + 92} tone="paper" dot>Decision engine</Tag>
          <Tag className="s3-name" x={APPR.x} y={APPR.y + 88} tone="amber" dot>Human approval</Tag>
          <Tag className="s3-revtag" x={110} y={208} tone="coral" dot>price-only revision</Tag>
          <Tag className="s3-name" x={STORE.x} y={STORE.y + 46} tone="blue" size={0.9} dot>shared facts</Tag>
          <span className="m-legend s3-legend" style={{ '--x': 1560, '--y': 688 } as CSSProperties}>
            <span><i className="sw run" />running</span>
            <span><i className="sw done" />done</span>
            <span><i className="sw reuse" />reused</span>
          </span>
        </>}
        deco={<>
          <Glow x={ENG.x} y={ENG.y} rx={260} color={palette.coral} opacity={0.13} />
          <Glow x={895} y={420} rx={330} ry={380} color={palette.blue} opacity={0.17} breathe />
          <Glow x={APPR.x} y={APPR.y} rx={200} color={palette.amber} opacity={0.18} />
          {/* parallel group outline */}
          <g className="s3-group" opacity={0.5}>
            <rect x={760} y={166} width={430} height={510} rx={40} fill="none" stroke={palette.blue} strokeWidth={1.4} strokeDasharray="2 7" />
            <path d="M760 208 V166 H802 M1190 634 V676 H1148" fill="none" stroke={palette.blue} strokeWidth={2} />
          </g>
          <Mark x={40} y={150} code="INPUTS" />
          <Mark x={1300} y={190} code="DECISION" />
          <Mark x={1560} y={300} />
        </>}>
        <Rings x={ENG.x} y={ENG.y - 6} r={92} color={palette.coral} opacity={0.4} />
        {/* idle connections */}
        <g className="s3-flows">
          {P_IN.map((d, i) => <g key={i}><Flow d={d} state="idle" width={1.6} /><path id={`s3-in-${i}`} d={d} fill="none" stroke="none" /></g>)}
          <Flow d={P_EV} state="idle" /><path id="s3-ev" d={P_EV} fill="none" stroke="none" />
          {P_PAR.map((d, i) => <g key={i}><Flow d={d} state="idle" /><path id={`s3-par-${i}`} d={d} fill="none" stroke="none" /></g>)}
          {P_OUT.map((d, i) => <Flow key={i} d={d} state="idle" />)}
          <Flow d={P_APP} state="idle" />
        </g>
        {/* active overlays, switched by the timeline */}
        <g className="s3-act-ev" opacity={0}><Flow d={P_EV} state="active" color={palette.coral} /></g>
        <g className="s3-act-par" opacity={0}>{P_PAR.concat(P_OUT).map((d, i) => <Flow key={i} d={d} state="active" color={palette.blue} />)}</g>
        <g className="s3-act-fin" opacity={0}><Flow d={P_PAR[2]} state="active" color={palette.coral} /><Flow d={P_OUT[2]} state="active" color={palette.coral} /></g>
        <g className="s3-act-app" opacity={0}><Flow d={P_APP} state="active" color={palette.amber} /></g>

        {/* inputs */}
        <At c={inputs[0].at} s={0.62} className="s3-in"><PdfQuote /></At>
        <At c={inputs[1].at} s={0.58} className="s3-in"><Spreadsheet /></At>
        <At c={inputs[2].at} s={0.6} className="s3-in"><Phone /></At>
        <At c={inputs[3].at} s={0.58} className="s3-in"><VoiceDevice /></At>

        <Flow d={P_STORE} state="feedback" color={palette.blue} arrow="none" />
        <At c={STORE}>
          {[0, 1, 2].map((k) => <g key={k}><g className="s3-store-disc"><Cyl z={k * 14} r={22} h={12} t={k === 2 ? 'blue' : 'neutral'} /></g></g>)}
        </At>
        {P_IN.map((d, i) => <Packet key={i} path={d} kind={(['doc', 'record', 'text', 'audio'] as const)[i]} dur={2.4} delay={i * 0.6} scale={0.8} />)}
        <At c={ENG} s={ES} className="s3-sys"><SuperlinkedEngine state="structure" /></At>
        <At c={TOWER} s={0.86} className="s3-sys"><SupervisorTower /></At>
        <At c={APPR} s={0.8} className="s3-sys"><ApprovalConsole /></At>
        <At c={{ x: APPR.x + 40, y: APPR.y - 50 }} className="s3-sys"><Person shirt={palette.amber} skin={2} facing="left" /></At>

        {/* agents: each starts as the department from Section 2 */}
        {agents.map((a, i) => (
          <g key={a.id} transform={`translate(${a.c.x} ${a.c.y})`}>
            <g className={`s3-move-${a.id}`}>
              <g className="s3-human" opacity={0}>
                <Room w={130} d={130} wall={42}>
                  <At c={O} x={12} y={8} z={8} s={0.78}><Workstation role={a.role} human /></At>
                  <At c={O} x={46} y={46} z={8}><Person shirt={[palette.blue, palette.mint, palette.violet, palette.coral][i]} skin={i} /></At>
                </Room>
              </g>
              <g className="s3-agent"><g transform={`scale(${AS})`}><AgentPad /><Workstation role={a.role} status="idle" /></g></g>
            </g>
          </g>
        ))}

        {/* unchanged results are reused; only Financial re-runs */}
        {[VAL, RFI, TECH].map((a) => <g key={a.id} className="s3-reuse-ring"><Rings x={a.c.x} y={a.c.y + 8} r={60} color={palette.violet} n={2} opacity={0.5} /></g>)}
        <g className="s3-fin-ring"><Rings x={FIN.c.x} y={FIN.c.y + 8} r={66} color={palette.coral} opacity={0.7} /></g>
        <g className="s3-sync">
          <Packet path={P_EV} kind="record" dur={2.2} scale={0.85} />
          <Packet path={P_PAR[2]} kind="coin" color={palette.coral} dur={2.2} delay={1.1} scale={0.85} />
          <Packet path={P_OUT[2]} kind="check" dur={2.2} delay={2.2} scale={0.85} />
        </g>
        {/* status lamps over the agent beacons */}
        <g className="s3-lamps">
          {agents.map((a) => <At key={a.id} c={lamp(a.c)} className={`s3-lamp-${a.id}`}><Lamp r={6.2} fill={a.id === 'fin' ? palette.mint : palette.violet} /></At>)}
          <At c={{ x: TOWER.x, y: TOWER.y - 81 }} className="s3-lamp-tower"><Lamp r={7} fill={palette.mint} /></At>
        </g>

        {/* travelling evidence */}
        <g className="s3-tok" opacity={0}><g transform="scale(1.3)"><Token kind="record" /></g></g>
        <g className="s3-rev" opacity={0}>
          <g transform="scale(1.4)"><Token kind="coin" color={palette.coral} /></g>
          <circle r={18} fill="none" stroke={palette.coral} strokeWidth={2} className="m-pulse ambient-css" opacity={0.6} />
        </g>
      </Art>
    </Slide>
  )
}
