import { useCallback } from 'react'
import { playSound } from '../../../core/sound'
import type { BoardRenderArgs } from '../../sdk/board/OnlineBoardRoom'
import { movable } from '../model/race'
import { Die } from '../components/Die'
import { RaceBoard } from '../components/RaceBoard'
import styles from '../components/RaceRound.module.css'
import { raceNote, shownPositions } from './replay'
import type { RaceMove, RaceServerView } from './types'
import { useRaceReplay } from './useRaceReplay'

/** Würfel-Wettlauf online: jeder würfelt an seinem Gerät, alle sehen dieselbe Strecke. */
export function OnlineRace({ view, me, players, turn, canPlay, busy, act }: BoardRenderArgs<RaceServerView>) {
  const meSeat = view.order.indexOf(me.id)
  const onLanded = useCallback((move: RaceMove) => {
    if (view.finished && view.last === move) playSound(view.winnerId === me.id ? 'win' : 'right')
    else if (move.hits.length) playSound('wrong')
    else if (move.again) playSound('right')
  }, [view.finished, view.last, view.winnerId, me.id])
  const { rolling, hop } = useRaceReplay(view, onLanded)
  const animating = rolling || hop !== null
  const winnerSeat = view.winnerId === null ? -1 : view.order.indexOf(view.winnerId)
  // Während der Animation gehört der Würfel noch dem, der gerade zieht.
  const seat = hop ? hop.move.player : winnerSeat >= 0 ? winnerSeat : turn ?? 0
  const mine = seat === meSeat
  const choosable = canPlay && !animating && view.phase === 'choose' ? movable(view.pos, seat) : []
  const note = raceNote({
    phase: view.phase, roll: view.roll, last: view.last, finished: view.finished && !animating,
    seat, mine, names: players.map((p) => p.name), meSeat,
  })

  return (
    <div className={styles.wrap}>
      <div className={styles.controls}>
        <Die value={view.roll} rolling={rolling || (busy && view.phase === 'roll')} color={players[seat]?.color ?? me.color}
          disabled={!canPlay || animating || view.phase !== 'roll'} onRoll={() => act({ type: 'roll' })} />
        <div className={styles.info}>
          {hop && hop.step > 0
            ? <span key={hop.step} className={styles.count}>{hop.step}</span>
            : <p key={note} className={styles.note} role="status">{animating ? '…' : note}</p>}
        </div>
      </div>
      <RaceBoard pos={shownPositions(view.pos, hop)} users={players} turn={seat} choosable={choosable}
        onChoose={(fig) => act({ type: 'move', fig })} />
    </div>
  )
}
