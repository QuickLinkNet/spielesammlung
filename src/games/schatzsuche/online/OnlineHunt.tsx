import { useCallback } from 'react'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import type { BoardRenderArgs } from '../../sdk/board/OnlineBoardRoom'
import { found, shotIcon, shotText } from '../model/map'
import type { Shot } from '../model/map'
import { HideStep } from '../components/HideStep'
import { HuntScores } from '../components/HuntScores'
import { HiddenMark, ShotMark } from '../components/ShotMark'
import { TreasureMap } from '../components/TreasureMap'
import styles from '../components/Hunt.module.css'
import type { HuntServerView } from './types'
import { useShotHold } from './useShotHold'

/** Schatzsuche online: jeder versteckt geheim am eigenen Gerät, dann abwechselnd suchen. */
export function OnlineHunt({ view, me, players, turn, canPlay, busy, act }: BoardRenderArgs<HuntServerView>) {
  const meSeat = Math.max(0, view.order.indexOf(me.id))
  const other = 1 - meSeat
  const onShot = useCallback((shot: Shot & { player: number }) => {
    speak(shotText(shot).replace(':', ','))
    playSound(shot.hit ? (shot.player === meSeat ? 'right' : 'wrong') : 'pop')
  }, [meSeat])
  const held = useShotHold(view, onShot)
  const name = (seat: number) => players[seat]?.name ?? '…'

  if (view.phase === 'hide') {
    if (!view.ready[meSeat]) return <HideStep user={me} cover={false} busy={busy} onDone={(cells) => act({ type: 'hide', cells })} />
    return (
      <div className={styles.wrap}>
        <p className={styles.note} role="status">✅ Versteckt! Warte, bis {name(other)} fertig ist … 🙈</p>
        <TreasureMap render={(c) => (view.mine?.includes(c) ? '💰' : null)} canTap={() => false} onTap={() => undefined} />
      </div>
    )
  }

  // Wessen Suche zeigen wir? Erst das letzte Ergebnis, dann wer dran ist; am Ende die eigene Karte.
  const focus = held ? held.player : view.finished ? meSeat : turn ?? meSeat
  const searching = focus === meSeat
  const shots = view.shots[focus] ?? []
  const note = held ? `${shotIcon(held)} ${held.player === meSeat ? 'Du' : name(held.player)} – ${shotText(held)}`
    : view.finished ? (view.winnerId === me.id ? '🏆 Du hast alle Schätze gefunden!' : `🏆 ${name(other)} hat alle Schätze gefunden!`)
      : searching ? `Suche die Schätze von ${name(other)}! Tippe ein Feld.` : `${name(focus)} sucht deine Schätze …`

  return (
    <div className={styles.wrap}>
      <HuntScores users={players} found={view.shots.map(found)} active={view.finished ? null : focus} />
      <p key={note} className={styles.note} role="status">
        <span className={styles.avatar} style={{ background: players[focus]?.color }} aria-hidden>{players[focus]?.avatar}</span>
        <span>{note}</span>
      </p>
      <TreasureMap highlight={held?.cell ?? null}
        render={(cell) => {
          const s = shots.find((x) => x.cell === cell)
          if (s) return <ShotMark shot={s} />
          // Sucht der andere, sieht man die eigenen Verstecke blass; am Ende auch die nicht gefundenen.
          const hidden = searching ? view.revealed?.[other] : view.mine
          return hidden?.includes(cell) ? <HiddenMark /> : null
        }}
        canTap={(cell) => searching && canPlay && !held && !shots.some((x) => x.cell === cell)}
        onTap={(cell) => act({ type: 'shoot', cell })} />
      <p className={styles.legend}>🌊 nichts · 2📡 = 2 Schätze direkt daneben · 💰 gefunden</p>
    </div>
  )
}
