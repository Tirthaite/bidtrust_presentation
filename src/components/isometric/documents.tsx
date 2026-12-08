/**
 * Document objects: supplier PDF, spreadsheet, tender binder, scanner, purchase order, policy.
 * All are drawn around a local footprint centred on (0, 0) in world units.
 */
import { INK, P, palette, topPlane, leftPlane, rightPlane, mix } from './geometry'
import { Prism, RoundBlock, Shadow, type GAttrs } from './primitives'

/* ── Supplier PDF quotation ────────────────────────────────────────── */

export function PdfQuote({ w = 64, d = 84, sheets = 3, lifted = false, ...rest }: { w?: number; d?: number; sheets?: number; lifted?: boolean } & GAttrs) {
  const x = -w / 2, y = -d / 2
  const topZ = sheets * 3 + (lifted ? 14 : 0)
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={4} />
      {Array.from({ length: sheets - 1 }, (_, i) => <Prism key={i} x={x + i * 2} y={y - i * 2} z={i * 3} w={w} d={d} h={3} t="paper" sw={1.6} />)}
      <g className="pdf-top">
        <Prism x={x + (sheets - 1) * 2} y={y - (sheets - 1) * 2} z={topZ - 3} w={w} d={d} h={3} t="paper" sw={1.8} />
        <g transform={topPlane(x + (sheets - 1) * 2, y - (sheets - 1) * 2, topZ)}>
          {/* folded corner */}
          <path d={`M${w - 14} 0 L${w} 14 L${w - 14} 14 Z`} fill="#E9E2D6" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
          <rect x={6} y={6} width={22} height={11} rx={3} fill={palette.coral} stroke={INK} strokeWidth={1.1} />
          <text x={17} y={14.5} textAnchor="middle" className="iso-mono" fontSize={7} fontWeight={700} fill="#fff">PDF</text>
          <rect x={32} y={9} width={18} height={4} rx={2} fill={INK} opacity={0.5} />
          {/* quotation table */}
          <rect x={6} y={24} width={w - 12} height={d - 34} rx={2} fill="none" stroke={INK} strokeWidth={0.9} opacity={0.7} />
          <rect x={6} y={24} width={w - 12} height={8} fill={mix(palette.coral, '#fff', 0.65)} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M6 ${40 + i * 9} H${w - 6}`} stroke={INK} strokeWidth={0.7} opacity={0.35} />)}
          <path d={`M${w * 0.55} 24 V${d - 10}`} stroke={INK} strokeWidth={0.7} opacity={0.35} />
          {[0, 1, 2].map((i) => <rect key={i} x={10} y={35 + i * 9} width={w * 0.34 - (i % 2) * 6} height={3} rx={1.5} fill={INK} opacity={0.45} />)}
          <rect className="pdf-price" x={w * 0.6} y={62} width={w * 0.3} height={7} rx={2} fill={palette.amber} stroke={INK} strokeWidth={0.9} />
        </g>
      </g>
    </g>
  )
}

/* ── Excel spreadsheet ─────────────────────────────────────────────── */

export function Spreadsheet({ w = 76, d = 72, ...rest }: { w?: number; d?: number } & GAttrs) {
  const x = -w / 2, y = -d / 2
  const cols = 4, rows = 5
  const cw = (w - 12) / cols, rh = (d - 22) / rows
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={4} />
      <Prism x={x} y={y} w={w} d={d} h={5} t="mint" sw={1.8} />
      <Prism x={x + 3} y={y + 3} z={5} w={w - 6} d={d - 6} h={2} t="paper" sw={1.4} />
      <g transform={topPlane(x + 3, y + 3, 7)}>
        <rect x={3} y={3} width={16} height={10} rx={2} fill="#2E9E6A" stroke={INK} strokeWidth={1} />
        <text x={11} y={10.5} textAnchor="middle" className="iso-mono" fontSize={7} fontWeight={700} fill="#fff">X</text>
        <rect x={3 + 20} y={5} width={w - 34} height={6} rx={2} fill="#fff" stroke={INK} strokeWidth={0.8} />
        {Array.from({ length: cols }, (_, c) => <rect key={'h' + c} x={3 + c * cw} y={16} width={cw} height={rh} fill={mix(palette.mint, '#fff', 0.35)} stroke={INK} strokeWidth={0.7} />)}
        {Array.from({ length: rows - 1 }, (_, r) => Array.from({ length: cols }, (_, c) => (
          <rect key={r + '-' + c} className={r === 1 ? 'xl-hl' : undefined} x={3 + c * cw} y={16 + (r + 1) * rh} width={cw} height={rh} fill={r === 1 ? palette.amber : '#fff'} stroke={INK} strokeWidth={0.6} strokeOpacity={0.7} />
        )))}
      </g>
    </g>
  )
}

/* ── Tender binder ─────────────────────────────────────────────────── */

export function TenderBinder({ w = 86, d = 110, h = 34, label = '60 pp', highlight = false, ...rest }: { w?: number; d?: number; h?: number; label?: string; highlight?: boolean } & GAttrs) {
  const x = -w / 2, y = -d / 2
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={6} />
      {/* back cover */}
      <Prism x={x} y={y} w={w} d={d} h={3} t="blue" sw={1.8} />
      {/* page block */}
      <Prism x={x + 3} y={y + 3} z={3} w={w - 6} d={d - 4} h={h - 6} t="paper" sw={1.6} />
      <g transform={leftPlane(x + 3, y + d - 1, h - 3)}>
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M2 ${3 + i * ((h - 8) / 7)} H${w - 8}`} stroke={INK} strokeWidth={0.6} opacity={0.35} />)}
      </g>
      <g transform={rightPlane(x + w - 3, y + d - 1, h - 3)}>
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M2 ${3 + i * ((h - 8) / 7)} H${d - 8}`} stroke={INK} strokeWidth={0.6} opacity={0.35} />)}
      </g>
      {/* section tabs on the right edge */}
      {[0, 1, 2, 3].map((i) => (
        <Prism key={i} x={x + w - 4} y={y + 12 + i * 22} z={6 + i * 5} w={9} d={14} h={4} t={[palette.coral, palette.amber, palette.mint, palette.violet][i]} sw={1.2} />
      ))}
      {/* cover */}
      <Prism x={x} y={y} z={h - 3} w={w} d={d} h={3} t="blue" sw={2} />
      <g transform={topPlane(x, y, h)}>
        <rect x={8} y={8} width={w - 16} height={26} rx={4} fill="#fff" stroke={INK} strokeWidth={1.2} />
        <text x={14} y={20} className="iso-mono" fontSize={8} fontWeight={700} fill={INK}>TENDER</text>
        <text x={14} y={30} className="iso-mono" fontSize={7} fill={INK} opacity={0.7}>{label} · specs</text>
        {[0, 1, 2].map((i) => <rect key={i} x={8} y={44 + i * 10} width={w - 16 - i * 14} height={4} rx={2} fill="#fff" opacity={0.75} />)}
        <rect className="tender-hl" x={8} y={76} width={w - 26} height={10} rx={3} fill={palette.amber} stroke={INK} strokeWidth={1} opacity={highlight ? 1 : 0.9} />
      </g>
    </g>
  )
}

/* ── Scanner with document ─────────────────────────────────────────── */

export function Scanner({ w = 96, d = 84, scanning = true, ...rest }: { w?: number; d?: number; scanning?: boolean } & GAttrs) {
  const x = -w / 2, y = -d / 2
  const bed = { x: x + 8, y: y + 8, w: w - 16, d: d - 22 }
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={6} />
      <RoundBlock x={x} y={y} w={w} d={d} h={18} r={10} t="neutral" />
      {/* glass bed */}
      <g transform={topPlane(bed.x, bed.y, 18)}>
        <rect x={0} y={0} width={bed.w} height={bed.d} rx={4} fill="#3A4058" stroke={INK} strokeWidth={1.4} />
      </g>
      {/* scanned document on the bed */}
      <g transform={topPlane(bed.x + 6, bed.y + 4, 18.5)}>
        <rect x={0} y={0} width={bed.w - 12} height={bed.d - 8} rx={1} fill={palette.sand} stroke={INK} strokeWidth={1} />
        {[6, 16, 24, 32, 40].map((yy, i) => <rect key={i} x={5} y={yy} width={(bed.w - 22) * (i === 0 ? 0.5 : i % 2 ? 0.9 : 0.7)} height={3} fill={INK} opacity={0.4} />)}
        {[4, 14, 22, 30].map((yy, i) => <rect key={'b' + i} className="ocr-region" x={3} y={yy} width={(bed.w - 18) * (i === 0 ? 0.56 : i % 2 ? 0.95 : 0.75)} height={7} rx={1.5} fill="none" stroke={palette.coral} strokeWidth={1.2} strokeDasharray="3 2" />)}
        <circle cx={bed.w - 24} cy={bed.d - 20} r={6} fill="none" stroke={palette.coral} strokeWidth={1.4} opacity={0.8} />
        {scanning && <rect className="scan-line" x={-2} y={0} width={bed.w - 8} height={3} rx={1.5} fill={palette.coral} />}
      </g>
      {/* control strip */}
      <g transform={topPlane(x + 8, y + d - 12, 18)}>
        <rect x={0} y={1} width={w - 16} height={7} rx={3} fill="#fff" stroke={INK} strokeWidth={1} />
        <circle cx={w - 22} cy={4.5} r={2.2} className="led" fill={palette.mint} stroke={INK} strokeWidth={0.6} />
        <circle cx={w - 30} cy={4.5} r={2.2} fill={palette.amber} stroke={INK} strokeWidth={0.6} />
      </g>
      {/* front vents */}
      <g transform={leftPlane(x, y + d, 18)}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={10 + i * 9} y={6} width={5} height={7} rx={1.5} fill={INK} opacity={0.25} />)}
      </g>
    </g>
  )
}

/* ── Purchase order receipt ────────────────────────────────────────── */

export function PurchaseOrder({ w = 60, d = 92, amount = '₹13,216', supplier = 'Deccan', approved = false, ...rest }: { w?: number; d?: number; amount?: string; supplier?: string; approved?: boolean } & GAttrs) {
  const x = -w / 2, y = -d / 2
  const zig = Array.from({ length: 7 }, (_, i) => `L${(w - (i + 0.5) * (w / 7)).toFixed(1)} ${d - 5} L${(w - (i + 1) * (w / 7)).toFixed(1)} ${d}`).join(' ')
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={4} />
      <Prism x={x} y={y} w={w} d={d - 6} h={2} t="paper" sw={1.2} />
      <g transform={topPlane(x, y, 2)}>
        <path d={`M0 0 H${w} V${d} ${zig} Z`} fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <rect x={6} y={6} width={22} height={10} rx={3} fill={INK} />
        <text x={17} y={13.5} textAnchor="middle" className="iso-mono" fontSize={7} fontWeight={700} fill="#fff">PO</text>
        <text x={32} y={14} className="iso-mono" fontSize={6.5} fill={INK}>SIM-DEMO-0001</text>
        <text x={6} y={28} className="iso-mono" fontSize={7} fill={INK} opacity={0.7}>Supplier</text>
        <text x={6} y={37} className="iso-mono" fontSize={8} fontWeight={700} fill={INK}>{supplier}</text>
        <path d={`M6 44 H${w - 6}`} stroke={INK} strokeOpacity={0.25} />
        <text x={6} y={55} className="iso-mono" fontSize={7} fill={INK} opacity={0.7}>Amount</text>
        <text x={6} y={65} className="iso-mono" fontSize={9} fontWeight={700} fill={INK}>{amount}</text>
        <circle cx={w - 14} cy={d - 22} r={9} fill={approved ? palette.mint : 'none'} stroke={approved ? INK : palette.slate} strokeWidth={1.4} strokeDasharray={approved ? undefined : '3 2'} />
        {approved && <path d={`M${w - 18} ${d - 22} l3 3 l5 -6`} fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />}
        <text x={6} y={d - 12} className="iso-mono" fontSize={5.5} fontWeight={700} fill={palette.red}>SIMULATED</text>
      </g>
    </g>
  )
}

/* ── Policy document with shield ───────────────────────────────────── */

export function PolicyDoc({ w = 44, d = 56, ...rest }: { w?: number; d?: number } & GAttrs) {
  const x = -w / 2, y = -d / 2
  return (
    <g {...rest}>
      <Prism x={x} y={y} w={w} d={d} h={3} t="paper" sw={1.6} />
      <g transform={topPlane(x, y, 3)}>
        <rect x={5} y={5} width={w * 0.5} height={5} rx={2} fill={palette.blue} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={5} y={16 + i * 7} width={w - 10 - (i % 2) * 8} height={2.5} rx={1} fill={INK} opacity={0.35} />)}
      </g>
      {(() => {
        const [sx, sy] = P(w * 0.18, d * 0.2, 3)
        return (
          <g transform={`translate(${sx} ${sy - 16})`}>
            <path d="M0 -11 L9 -7 V1 Q9 8 0 12 Q-9 8 -9 1 V-7 Z" fill={palette.blue} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
            <path d="M-3.5 0 L-1 2.5 L4 -3" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )
      })()}
    </g>
  )
}

/* ── Paper stack (department piles, queues) ───────────────────────── */

export function PaperPile({ n = 4, w = 34, d = 44, accent, ...rest }: { n?: number; w?: number; d?: number; accent?: string } & GAttrs) {
  const x = -w / 2, y = -d / 2
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={3} opacity={0.1} />
      {Array.from({ length: n }, (_, i) => <Prism key={i} x={x + ((i * 7) % 3) - 1} y={y - ((i * 5) % 3) + 1} z={i * 3.2} w={w} d={d} h={3.2} t="paper" sw={1.3} />)}
      {accent && (
        <g transform={topPlane(x, y, n * 3.2)}>
          <rect x={4} y={4} width={w * 0.5} height={5} rx={2} fill={accent} stroke={INK} strokeWidth={0.8} />
          {[0, 1, 2].map((i) => <rect key={i} x={4} y={14 + i * 7} width={w - 8 - (i % 2) * 8} height={2.5} rx={1} fill={INK} opacity={0.35} />)}
        </g>
      )}
    </g>
  )
}

