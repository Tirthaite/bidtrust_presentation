/** Small animated isometric scene for the welcome modal. */
import { IsoScene, SuperlinkedEngine, PdfQuote, Phone, Workstation, Flow, Packet, Pill, curveD, palette } from '../isometric'

export function WelcomeArt() {
  const a = curveD({ x: 96, y: 236 }, { x: 196, y: 262 }, 0.5)
  const b = curveD({ x: 328, y: 262 }, { x: 402, y: 212 }, 0.5)
  return (
    <IsoScene w={500} h={360} label="Supplier quotations flow into the Superlinked SIE engine and on to a procurement agent" gridOrigin={[260, 220]}>
      <Flow d={a} state="active" />
      <Flow d={b} state="active" color={palette.blue} />
      <g transform="translate(70 200) scale(0.7)"><PdfQuote /></g>
      <g transform="translate(110 270) scale(0.6)"><Phone /></g>
      <g transform="translate(262 236) scale(0.64)"><SuperlinkedEngine state="structure" /></g>
      <g transform="translate(430 196) scale(0.62)"><Workstation role="financial" status="running" /></g>
      <Packet path={a} kind="doc" dur={2.6} />
      <Packet path={b} kind="record" dur={2.6} delay={1.3} />
      <Pill x={262} y={120} text="Superlinked SIE" tone="coral" bold />
    </IsoScene>
  )
}
