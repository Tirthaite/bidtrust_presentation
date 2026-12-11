/** Closing: three suppliers, no answers. Hands over to the live demonstration. */
import { ArrowUpRight } from 'lucide-react'
import { palette } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import { At, Bubble, Factory, Person, Tree, Truck } from '../art/kit'
import { Glow, Mark, Rings, Trail } from '../art/deco'
import { Packet, Prism, Shadow, Plate, Token, topPlane, INK } from '../../components/isometric'
import { DEMO_URL, suppliers } from '../data'

const W = 1600, H = 600
const O = { x: 0, y: 0 }
const SITES = [{ x: 330, y: 280 }, { x: 800, y: 280 }, { x: 1270, y: 280 }]
// One tender box in front: each supplier's quotation converges on it.
const BOX = { x: 800, y: 556 }
const TRAILS = SITES.map((c, i) => i === 1
  ? `M${c.x - 70} ${c.y + 194} C ${c.x - 70} ${BOX.y - 40}, ${BOX.x - 70} ${BOX.y - 30}, ${BOX.x - 18} ${BOX.y - 30}`
  : `M${c.x} ${c.y + 194} C ${c.x} ${BOX.y - 10}, ${BOX.x + (i ? 160 : -160)} ${BOX.y - 22}, ${BOX.x + (i ? 44 : -44)} ${BOX.y - 22}`)

function TenderBox() {
  return (
    <g>
      <Shadow x={-40} y={-40} w={80} d={80} spread={6} round />
      <Plate x={-40} y={-40} w={80} d={80} h={6} r={14} t="neutral" />
      <Prism x={-24} y={-24} z={6} w={48} d={48} h={30} t="ink" />
      <g transform={topPlane(-24, -24, 36)}><rect x={14} y={21} width={20} height={6} rx={2} fill={palette.amber} stroke="#11141F" strokeWidth={1} /></g>
    </g>
  )
}

export function S6Live() {
  const build: Build = (tl, q) => {
    tl.from(q('.s6-site'), { y: 80, stagger: 0.28, duration: 0.95, ease: 'power3.out' }, 0.3)
    tl.from(q('.s6-tree'), { scale: 0, transformOrigin: '50% 100%', stagger: 0.04, duration: 0.4, ease: 'back.out(2)' }, 1.0)
    tl.from(q('.s6-name'), { opacity: 0, y: 10, stagger: 0.25, duration: 0.4 }, 1.1)
    tl.from(q('.s6-q'), { scale: 0, transformOrigin: '50% 100%', stagger: 0.25, duration: 0.45, ease: 'back.out(2.6)' }, 1.5)
    tl.from(q('.m-cta-row'), { opacity: 0, y: 18, duration: 0.6 }, 1.9)
    tl.from(q('.s6-box'), { y: -40, duration: 0.6, ease: 'back.out(1.8)' }, 1.4)
    tl.from(q('.s6-trail'), { opacity: 0, stagger: 0.2, duration: 0.5 }, 1.6)
  }

  return (
    <Slide index={5} build={build} className="s6" label="Transition to the live demonstration">
      <Head n="Live" kicker="Live demonstration" layout="center"
        lines={['Three suppliers.', <><span className="mu">One decision. </span><span className="hl">Who deserves to win?</span></>]}
        desc="Different quotation formats, different prices and different levels of compliance. Let's see how BidTrust evaluates them." />
      <Art w={W} h={H} grid gridOrigin={[800, 300]} label="Three supplier factories, Narmada, Deccan and Konkan, side by side, each marked with a question mark."
        html={<>
          {suppliers.map((s, i) => <Tag key={s} className="s6-name" x={SITES[i].x} y={SITES[i].y + 168} tone="paper" size={1.4}>{s}</Tag>)}
        </>}
        deco={<>
          {SITES.map((c, i) => <Glow key={i} x={c.x} y={c.y + 40} rx={260} color={palette.blue} opacity={0.12} />)}
          <Glow x={BOX.x} y={BOX.y} rx={220} color={palette.amber} opacity={0.22} breathe />
          <Mark x={40} y={60} code="RFQ" />
          <Mark x={1566} y={60} />
          <Mark x={40} y={560} />
          <Mark x={1430} y={560} code="3 / 3 RECEIVED" />
        </>}>
        {TRAILS.map((d, i) => <g key={i} className="s6-trail"><Trail d={d} color={INK} opacity={0.5} /></g>)}
        {TRAILS.map((d, i) => <Packet key={i} path={d} kind="doc" dur={3.2} delay={i * 1.05} />)}
        <At c={BOX} className="s6-box"><TenderBox /></At>
        <At c={{ x: BOX.x, y: BOX.y - 20 }}><Rings x={0} y={0} r={58} color={palette.amber} opacity={0.7} /></At>
        <At c={{ x: BOX.x + 4, y: BOX.y - 66 }}><g className="m-float ambient-css"><g transform="scale(1.2)"><Token kind="question" /></g></g></At>
        {SITES.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y})`}>
            <g className="s6-site">
              <Factory accent={palette.blue} />
              <At c={O} x={-60} y={60} z={8}><Person shirt={[palette.blue, palette.mint, palette.violet][i]} skin={i} carry="doc" facing="right" /></At>
              <At c={O} x={70} y={-30} z={8}><Person shirt={palette.slate} skin={i + 1} pose="point" /></At>
              <At c={O} x={40} y={110} z={8}><g className="m-drive ambient-css" style={{ animationDelay: `${-i * 1.7}s` }}><g transform="scale(0.72)"><Truck cargo={[palette.blue, palette.violet, palette.mint][i]} /></g></g></At>
            </g>
            <At c={O} x={10} y={-10} z={170}><g className="s6-q"><Bubble text="?" size={22} fill={palette.amber} /></g></At>
          </g>
        ))}
        {/* trees between sites */}
        {[[565, 230], [580, 310], [1035, 230], [1050, 310], [100, 400], [1500, 400], [120, 500], [1470, 505], [640, 470], [960, 470]].map(([x, y], i) => (
          <At key={i} c={{ x, y }} s={0.9}><g className="s6-tree"><Tree /></g></At>
        ))}
      </Art>
      <div className="m-cta-row">
        {DEMO_URL ? (
          <a className="m-cta nb-btn" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Start Live Demo <ArrowUpRight size={22} aria-hidden /></a>
        ) : (
          <span className="m-cta nb-btn is-off" role="link" aria-disabled="true" title="Set the live application URL in src/data/submission.ts (id 'app') or VITE_BIDTRUST_APP_URL">Start Live Demo <ArrowUpRight size={22} aria-hidden /></span>
        )}
        {!DEMO_URL && <span className="m-cta-note mono">Demo URL not configured</span>}
      </div>
    </Slide>
  )
}
