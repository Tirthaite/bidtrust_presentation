/** Closing: three suppliers, no answers. Hands over to the live demonstration. */
import { ArrowUpRight } from 'lucide-react'
import { palette } from '../../components/isometric'
import { Art, Tag } from '../Art'
import { Slide, Head, type Build } from '../Deck'
import { At, Bubble, Factory, Person, Tree, Truck } from '../art/kit'
import { DEMO_URL, suppliers } from '../data'

const W = 1600, H = 600
const O = { x: 0, y: 0 }
const SITES = [{ x: 330, y: 300 }, { x: 800, y: 300 }, { x: 1270, y: 300 }]

export function S6Live() {
  const build: Build = (tl, q) => {
    tl.from(q('.s6-site'), { y: 80, stagger: 0.28, duration: 0.95, ease: 'power3.out' }, 0.3)
    tl.from(q('.s6-tree'), { scale: 0, transformOrigin: '50% 100%', stagger: 0.04, duration: 0.4, ease: 'back.out(2)' }, 1.0)
    tl.from(q('.s6-name'), { opacity: 0, y: 10, stagger: 0.25, duration: 0.4 }, 1.1)
    tl.from(q('.s6-q'), { scale: 0, transformOrigin: '50% 100%', stagger: 0.25, duration: 0.45, ease: 'back.out(2.6)' }, 1.5)
    tl.from(q('.m-cta-row'), { opacity: 0, y: 18, duration: 0.6 }, 1.9)
  }

  return (
    <Slide index={5} build={build} className="s6" label="Transition to the live demonstration">
      <Head n="Live" kicker="Three suppliers. One tender." lines={['Does the cheapest supplier', 'always win?']} accent={1} />
      <Art w={W} h={H} grid gridOrigin={[800, 300]} label="Three supplier factories, Narmada, Deccan and Konkan, side by side, each marked with a question mark."
        html={<>
          {suppliers.map((s, i) => <Tag key={s} className="s6-name" x={SITES[i].x} y={SITES[i].y + 176} tone="paper" size={1.4}>{s}</Tag>)}
        </>}>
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
        {[[565, 250], [580, 330], [1035, 250], [1050, 330], [110, 420], [1490, 420]].map(([x, y], i) => (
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
