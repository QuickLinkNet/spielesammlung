import type { BoardRoundProps } from '../sdk/board/BoardGame'
import { BoardGame } from '../sdk/board/BoardGame'
import type { GameProps } from '../sdk/types'
import type { Side } from './model/types'
import { MatchScreen } from './components/MatchScreen'

/** Eine Partie im Brettspiel-Gerüst: du unten, die Eule oben; wer anfängt, wechselt jede Runde. */
function WirbelRound({ seats, round, onDone, onBack }: BoardRoundProps<null>) {
  const starter: Side = round % 2 === 1 ? 0 : 1
  return <MatchScreen me={seats[0].user} owl={seats[1].user} level={seats[1].bot ?? 'leicht'} starter={starter}
    onOver={(winner) => onDone([seats[winner].user.id])} onBack={onBack} />
}

/**
 * Wirbelwesen (Testversion): Kugel schleudern, Drall geben, plopp – Wesen kämpfen um Kraftplatten.
 * Vorerst gegen die Eule; ein Online-Duell kann später andocken (Würfe sind deterministisch nachrechenbar).
 */
export default function WirbelwesenGame(props: GameProps) {
  return <BoardGame {...props} gameId="wirbelwesen" title="🌀 Wirbelwesen" defaultOptions={null} localHumans={false}
    setup={{ startLabel: 'In die Arena! 🌀' }} renderRound={(r) => <WirbelRound {...r} />} />
}
