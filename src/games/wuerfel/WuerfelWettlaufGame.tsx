import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import type { RaceOptions } from './model/options'
import { RaceRound } from './components/RaceRound'

export default function WuerfelWettlaufGame(props: GameProps) {
  return (
    <BoardGame<RaceOptions> {...props} gameId="wuerfel" title="🎲 Würfel-Wettlauf" defaultOptions={{ figures: 2 }}
      setup={{ startLabel: "Los geht's! 🎲", maxOpponents: 3 }}
      renderOptions={(o, set) => (
        <ChoiceGroup title="Wie viele Figuren hat jeder?" selected={String(o.figures)}
          onSelect={(v) => set({ figures: v === '1' ? 1 : 2 })}
          choices={[{ value: '1', label: 'Eine · kurz', icon: '🏃' }, { value: '2', label: 'Zwei · mit Taktik', icon: '🏃🏃' }]} />
      )}
      describeOptions={(o) => (o.figures === 1 ? '1 Figur' : '2 Figuren')}
      renderRound={(r) => <RaceRound {...r} />} />
  )
}
