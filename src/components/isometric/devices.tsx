/** Communication devices: WhatsApp phone and the voice-processing unit. */
import { INK, P, palette, topPlane, leftPlane, mix } from './geometry'
import { Prism, RoundBlock, Shadow, Cyl, type GAttrs } from './primitives'

const WA = '#25A36A'

/** Miniature smartphone lying on the ground with a WhatsApp-style chat. */
export function Phone({ w = 50, d = 92, ...rest }: { w?: number; d?: number } & GAttrs) {
  const x = -w / 2, y = -d / 2
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={5} round />
      <RoundBlock x={x} y={y} w={w} d={d} h={7} r={9} t="ink" />
      <g transform={topPlane(x, y, 7)}>
        <rect x={4} y={5} width={w - 8} height={d - 10} rx={6} fill="#F4EFE6" stroke="#0E111B" strokeWidth={1} />
        <rect x={4} y={5} width={w - 8} height={13} rx={6} fill={WA} />
        <rect x={4} y={12} width={w - 8} height={6} fill={WA} />
        <circle cx={11} cy={11.5} r={3.2} fill="#fff" />
        <rect x={17} y={9.5} width={16} height={3.5} rx={1.7} fill="#fff" opacity={0.9} />
        <rect x={w / 2 - 5} y={1.6} width={10} height={2} rx={1} fill="#5A6180" />
        {/* chat bubbles */}
        <g className="wa-b1"><rect x={8} y={23} width={26} height={11} rx={4} fill="#fff" stroke={INK} strokeWidth={0.9} /><rect x={11} y={26.5} width={18} height={2.4} rx={1} fill={INK} opacity={0.45} /><rect x={11} y={30} width={11} height={2} rx={1} fill={INK} opacity={0.3} /></g>
        <g className="wa-b2"><rect x={w - 36} y={38} width={28} height={11} rx={4} fill="#D3F4C9" stroke={INK} strokeWidth={0.9} /><rect x={w - 33} y={41.5} width={20} height={2.4} rx={1} fill={INK} opacity={0.45} /></g>
        <g className="wa-b3"><rect x={8} y={53} width={30} height={15} rx={4} fill="#fff" stroke={INK} strokeWidth={0.9} /><rect x={11} y={56.5} width={22} height={2.4} rx={1} fill={INK} opacity={0.45} /><rect x={11} y={60} width={16} height={2.4} rx={1} fill={palette.coral} /><rect x={11} y={63.5} width={12} height={2} rx={1} fill={INK} opacity={0.3} /></g>
        <rect x={7} y={d - 15} width={w - 22} height={6} rx={3} fill="#fff" stroke={INK} strokeWidth={0.8} />
        <circle cx={w - 10} cy={d - 12} r={3.5} fill={WA} />
      </g>
    </g>
  )
}

/** Audio-processing unit: microphone, waveform display, transcript card and ports. */
export function VoiceDevice({ w = 92, d = 64, active = true, ...rest }: { w?: number; d?: number; active?: boolean } & GAttrs) {
  const x = -w / 2, y = -d / 2
  const bars = [5, 11, 18, 9, 22, 15, 7, 17, 12, 6, 14, 8]
  const [mx, my] = P(x + w * 0.28, y + d * 0.4, 20)
  return (
    <g {...rest}>
      <Shadow x={x} y={y} w={w} d={d} spread={6} round />
      <RoundBlock x={x} y={y} w={w} d={d} h={20} r={11} t="violet" />
      {/* waveform display on the front-left face */}
      <g transform={leftPlane(x + 6, y + d, 17)}>
        <rect x={0} y={0} width={w - 12} height={14} rx={3} fill="#2A2F43" stroke={INK} strokeWidth={1} />
        {bars.map((b, i) => (
          <rect key={i} x={5 + i * ((w - 22) / bars.length)} y={7 - b / 3.6} width={2.6} height={b / 1.8} rx={1.3} fill={palette.mint} className={active ? 'wave-bar' : undefined} style={active ? { animationDelay: `${i * 0.08}s` } : undefined} />
        ))}
      </g>
      {/* playback controls on top */}
      <g transform={topPlane(x + w * 0.55, y + 8, 20)}>
        <rect x={0} y={0} width={w * 0.38} height={d - 16} rx={5} fill={mix(palette.violet, '#fff', 0.6)} stroke={INK} strokeWidth={1.1} />
        <path d={`M${w * 0.12} ${d * 0.3} l9 5 l-9 5 Z`} fill={INK} />
        <rect x={6} y={d - 30} width={w * 0.38 - 12} height={3} rx={1.5} fill={INK} opacity={0.3} />
        <rect x={6} y={d - 30} width={(w * 0.38 - 12) * 0.6} height={3} rx={1.5} fill={palette.coral} />
      </g>
      {/* microphone */}
      <Cyl cx={x + w * 0.28} cy={y + d * 0.4} z={20} r={5} h={14} t="ink" />
      <g transform={`translate(${mx} ${my - 34})`}>
        <rect x={-9} y={-16} width={18} height={28} rx={9} fill="#3A4058" stroke={INK} strokeWidth={1.8} />
        {[-8, -3, 2, 7].map((yy) => <path key={yy} d={`M-5 ${yy} H5`} stroke="#8D94AE" strokeWidth={1.2} strokeLinecap="round" />)}
        <circle cx={0} cy={-22} r={2.8} className={active ? 'led' : undefined} fill={palette.coral} stroke={INK} strokeWidth={1} />
      </g>
    </g>
  )
}

/** Standing transcript card produced by the voice unit. */
export function TranscriptCard({ w = 70, h = 40, ...rest }: { w?: number; h?: number } & GAttrs) {
  return (
    <g {...rest}>
      <Prism x={-w / 2} y={-3} w={w} d={6} h={4} t="neutral" sw={1.4} />
      <g transform={leftPlane(-w / 2 + 4, 0, h + 4)}>
        <rect x={0} y={0} width={w - 8} height={h} rx={3} fill="#fff" stroke={INK} strokeWidth={1.6} />
        <text x={5} y={10} className="iso-mono" fontSize={6.5} fontWeight={700} fill={palette.violet}>HI/EN</text>
        {[0, 1, 2].map((i) => <rect key={i} className="tx-frag" x={5} y={15 + i * 7} width={(w - 18) * (i === 2 ? 0.55 : 1)} height={3} rx={1.5} fill={INK} opacity={0.45} />)}
      </g>
    </g>
  )
}
