import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { OnlineBoardRoom } from '../sdk/board/OnlineBoardRoom'
import type { RaceOptions } from './model/options'
import { RaceRound } from './components/RaceRound'
import { OnlineRace } from './online/OnlineRace'
import type { RaceServerView } from './online/types'

const TITLE = '🎲 Würfel-Wettlauf'

/** Würfel-Wettlauf: gegen die Eule oder online mit 2–4 Spielern (jeder am eigenen Gerät). */
export default function WuerfelWettlaufGame(props: GameProps) {
  return (
    <BoardGame<RaceOptions> {...props} gameId="wuerfel" title={TITLE} defaultOptions={{ figures: 2 }}
      setup={{ startLabel: "Los geht's! 🎲", maxOpponents: 3 }}
      renderOptions={(o, set) => (
        <ChoiceGroup title="Wie viele Figuren hat jeder?" selected={String(o.figures)}
          onSelect={(v) => set({ figures: v === '1' ? 1 : 2 })}
          choices={[{ value: '1', label: 'Eine · kurz', icon: '🏃' }, { value: '2', label: 'Zwei · mit Taktik', icon: '🏃🏃' }]} />
      )}
      describeOptions={(o) => (o.figures === 1 ? '1 Figur' : '2 Figuren')}
      renderRound={(r) => <RaceRound {...r} />}
      online={{
        maxSeats: 4,
        roomOptions: (o) => ({ figures: o.figures }),
        renderRoom: (code, nav) => (
          <OnlineBoardRoom<RaceServerView> gameId="wuerfel" code={code} title={TITLE} me={props.me} accounts={props.accounts} {...nav}
            maxSeats={4} resultDelayMs={3400} moveSound={false} renderBoard={(args) => <OnlineRace {...args} />} />
        ),
      }} />
  )
}
