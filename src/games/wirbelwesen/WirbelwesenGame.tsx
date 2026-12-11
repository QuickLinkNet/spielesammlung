import { useState } from 'react'
import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import type { BoardRoundProps } from '../sdk/board/BoardGame'
import { BoardGame } from '../sdk/board/BoardGame'
import type { GameProps } from '../sdk/types'
import { LEVEL_NAMES } from './config/tricks'
import type { TrickLevel } from './config/tricks'
import type { Team } from './model/teams'
import type { Side } from './model/types'
import { MatchScreen } from './components/MatchScreen'
import { WirbelOnlineRoom } from './online/WirbelOnlineRoom'
import { TeamPicker } from './components/team/TeamPicker'
import { saveTeam } from './play/lastTeam'
import { Practice } from './tutorial/components/Practice'
import { LESSONS } from './tutorial/lessons'
import { loadStars } from './tutorial/progress'

/** Einstellungen, die „Wie letztes Mal“ pro Konto merkt. */
interface WirbelOptions {
  mode: TrickLevel
}

const DEFAULTS: WirbelOptions = { mode: 'leicht' }
/** Alte Vorlagen (vor den Tricks) hatten keine Einstellungen. */
const modeOf = (o: WirbelOptions | null): TrickLevel => (o?.mode === 'normal' ? 'normal' : 'leicht')

/**
 * Eine Partie im Brettspiel-Gerüst: erst Team-Wahl (dein letztes Team ist vorgewählt), dann die Arena.
 * Du unten, die Eule oben; wer anfängt, wechselt jede Runde.
 */
function WirbelRound({ seats, options, round, onDone, onBack }: BoardRoundProps<WirbelOptions | null>) {
  const [teams, setTeams] = useState<[Team, Team] | null>(null)
  const starter: Side = round % 2 === 1 ? 0 : 1
  const [me, owl] = [seats[0].user, seats[1].user]
  const level = seats[1].bot ?? 'leicht'
  if (!teams) {
    return <TeamPicker me={me} owl={owl} level={level} onBack={onBack}
      onDone={(t) => { saveTeam(me.id, t[0]); setTeams(t) }} />
  }
  return <MatchScreen me={me} owl={owl} level={level} mode={modeOf(options)} teams={teams} starter={starter} confirmBack
    onOver={(winner, detail) => onDone([seats[winner].user.id], detail ?? undefined)} onBack={onBack} />
}

/**
 * Wirbelwesen (Testversion): Team wählen, Kugel schleudern, Drall geben, plopp – Wesen kämpfen um Kraftplatten.
 * Gegen die Eule oder online zu zweit, jeder am eigenen Gerät (online/: Draft im Wechsel, Gegnerwurf als Wiederholung).
 */
export default function WirbelwesenGame(props: GameProps) {
  const [practice, setPractice] = useState(false)
  if (practice) return <Practice me={props.me} onExit={() => setPractice(false)} />
  const fresh = loadStars(props.me.id, LESSONS.map((l) => l.id)).length === 0
  return <BoardGame<WirbelOptions | null> {...props} gameId="wirbelwesen" title="🌀 Wirbelwesen" defaultOptions={DEFAULTS} localHumans={false}
    lobbyExtras={[{
      icon: '🎓', label: 'Üben', hint: 'Übungswiese mit Funzel', onClick: () => setPractice(true),
      glow: fresh ? 'Neu hier? Erst üben!' : undefined,
    }]}
    setup={{ startLabel: 'In die Arena! 🌀', owls: ['kueken', 'leicht', 'schlau'] }}
    online={{
      renderRoom: (code, nav) => <WirbelOnlineRoom code={code} me={props.me} accounts={props.accounts} {...nav} />,
    }}
    renderOptions={(o, set) => (
      <ChoiceGroup title="Dein Modus" selected={modeOf(o)} onSelect={(mode) => set({ mode })}
        choices={[
          { value: 'leicht', label: 'Leicht · breite Ringe, ganze Bahn', icon: '🐢' },
          { value: 'normal', label: 'Normal · knapper, kurze Bahn', icon: '⚡' },
        ]} />
    )}
    describeOptions={(o) => `Modus ${LEVEL_NAMES[modeOf(o)]}`}
    renderRound={(r) => <WirbelRound {...r} />} />
}
