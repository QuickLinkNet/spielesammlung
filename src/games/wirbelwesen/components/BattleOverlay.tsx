import { portraitUrl } from '../art'
import { styleOf } from '../config/elements'
import type { Battle, Side } from '../model/types'
import { bonusTexts } from '../play/messages'
import type { Names } from '../play/messages'
import { ElementDuel } from './ElementDuel'
import styles from './BattleOverlay.module.css'

/** Kampf auf einer Platte: beide Wesen gegenüber, dann Werte mit Boni + Element-Duell, dann leuchtet der Sieger. */
export function BattleOverlay({ battle, names }: { battle: Battle; names: Names }) {
  const { plate, fighters, power, winner, step } = battle
  const fighter = (side: Side) => {
    const me = fighters[side], foe = fighters[1 - side]
    const shown = step === 0 ? me.unit.creature.kraft : power[side].value
    const bonuses = step === 0 ? [] : bonusTexts(power[side], me, foe)
    return (
      <div className={`${styles.fighter} ${step === 2 && winner === side ? styles.win : ''}`}>
        <img src={portraitUrl(me.unit.creature)} alt="" />
        <b>{me.unit.creature.name}</b>
        <small>{side === 0 ? 'deins' : names[1]}</small>
        <span className={styles.power}>{shown}</span>
        <span className={styles.bonus}>{step === 0 ? '' : bonuses.join(' · ') || 'kein Bonus'}</span>
      </div>
    )
  }
  return (
    <div className={styles.backdrop} role="dialog" aria-live="polite" aria-label="Kampf">
      <div className={styles.card}>
        <h2>Kampf auf der {styleOf(plate.kind).name}-Platte!</h2>
        <div className={styles.vs}>
          {fighter(0)}
          <span className={styles.x}>VS</span>
          {fighter(1)}
          {step > 0 && <ElementDuel battle={battle} />}
        </div>
      </div>
    </div>
  )
}
