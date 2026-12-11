import { Deck } from './Deck'
import { S1Contradiction } from './slides/S1Contradiction'
import { S2Workflow } from './slides/S2Workflow'
import { S3Agents } from './slides/S3Agents'
import { S4Retrieval } from './slides/S4Retrieval'
import { S5Authority } from './slides/S5Authority'
import { S6Live } from './slides/S6Live'

/** Curiosity → existing problem → solution → technical challenge → Superlinked → live demonstration. */
export function MentorsApp() {
  return (
    <Deck>
      <S1Contradiction />
      <S2Workflow />
      <S3Agents />
      <S4Retrieval />
      <S5Authority />
      <S6Live />
    </Deck>
  )
}
