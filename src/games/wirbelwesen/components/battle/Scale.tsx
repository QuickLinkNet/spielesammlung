import type { CSSProperties } from 'react'
import { dropOrder, sideBlocks, tiltOf } from '../../model/scale'
import type { Battle, Side } from '../../model/types'
import type { Names } from '../../play/messages'
import { Tower } from './Tower'
import { useScaleShow } from './useScaleShow'
import styles from './Scale.module.css'

/**
 * Kampf als Waage (Wippe): links dein Wesen, rechts der Gegner. Grundkraft + müde stehen gleich,
 * die Boni fallen einzeln als Klötze, der Balken neigt sich nach jedem – am Ende kippt er zum Sieger.
 * Unten: Name und Kraft je Seite (genau der Kampfwert aus powerOf, sobald alle Klötze liegen).
 */
export function Scale({ battle, names }: { battle: Battle; names: Names }) {
  const dropped = useScaleShow(battle)
  const order = dropOrder(battle)
  const fallen = order.slice(0, dropped)
  const last = dropped > 0 ? order[dropped - 1] : null
  const done = battle.step === 2
  const tilt = tiltOf(battle, dropped, done)
  const blocksOf = (side: Side) => [...sideBlocks(battle, side).filter((b) => b.early), ...fallen.filter((b) => b.side === side)]
  const sides = ([0, 1] as const).map((side) => ({ side, blocks: blocksOf(side) }))
  return (
    <div className={styles.scale}>
      <div className={styles.field}>
        <div className={styles.beam} style={{ '--tilt': `${tilt}deg` } as CSSProperties}>
          {sides.map(({ side, blocks }) => <Tower key={side} battle={battle} side={side} blocks={blocks} last={last} />)}
        </div>
        <span className={styles.pivot} aria-hidden />
      </div>
      <div className={styles.labels}>
        {sides.map(({ side, blocks }) => {
          const total = blocks.reduce((s, b) => s + b.amount, 0)
          return (
            <p key={side} className={done && battle.winner === side ? styles.best : ''}>
              <b>{battle.fighters[side].unit.creature.name}</b>
              <small>{side === 0 ? 'deins' : names[1]}</small>
              <span>💪 {total}</span>
            </p>
          )
        })}
      </div>
    </div>
  )
}
