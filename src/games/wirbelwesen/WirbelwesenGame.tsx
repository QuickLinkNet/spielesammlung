import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import type { BoardRoundProps } from '../sdk/board/BoardGame'
import { BoardGame } from '../sdk/board/BoardGame'
import type { GameProps } from '../sdk/types'
import { LEVEL_NAMES } from './config/tricks'
import type { TrickLevel } from './config/tricks'
import type { Side } from './model/types'
import { MatchScreen } from './components/MatchScreen'

/** Einstellungen, die „Wie letztes Mal“ pro Konto merkt. */
interface WirbelOptions {
  mode: TrickLevel
}

const DEFAULTS: WirbelOptions = { mode: 'leicht' }
/** Alte Vorlagen (vor den Tricks) hatten keine Einstellungen. */
const modeOf = (o: WirbelOptions | null): TrickLevel => (o?.mode === 'normal' ? 'normal' : 'leicht')

/** Eine Partie im Brettspiel-Gerüst: du unten, die Eule oben; wer anfängt, wechselt jede Runde. */
function WirbelRound({ seats, options, round, onDone, onBack }: BoardRoundProps<WirbelOptions | null>) {
  const starter: Side = round % 2 === 1 ? 0 : 1
  return <MatchScreen me={seats[0].user} owl={seats[1].user} level={seats[1].bot ?? 'leicht'} mode={modeOf(options)} starter={starter}
    onOver={(winner) => onDone([seats[winner].user.id])} onBack={onBack} />
}

/**
 * Wirbelwesen (Testversion): Kugel schleudern, Drall geben, plopp – Wesen kämpfen um Kraftplatten.
 * Vorerst gegen die Eule; ein Online-Duell kann später andocken (Würfe sind deterministisch nachrechenbar).
 */
export default function WirbelwesenGame(props: GameProps) {
  return <BoardGame<WirbelOptions | null> {...props} gameId="wirbelwesen" title="🌀 Wirbelwesen" defaultOptions={DEFAULTS} localHumans={false}
    setup={{ startLabel: 'In die Arena! 🌀' }}
    renderOptions={(o, set) => (
      <ChoiceGroup title="Dein Modus" selected={modeOf(o)} onSelect={(mode) => set({ mode })}
        choices={[
          { value: 'leicht', label: 'Leicht · breite Ringe, ganze Bahn', icon: '🐣' },
          { value: 'normal', label: 'Normal · knapper, kurze Bahn', icon: '⚡' },
        ]} />
    )}
    describeOptions={(o) => `Modus ${LEVEL_NAMES[modeOf(o)]}`}
    renderRound={(r) => <WirbelRound {...r} />} />
}
