import type { CSSProperties } from 'react'
import { ELEMENTS, MOTTO } from '../config/elements'
import type { Battle } from '../model/types'
import styles from './ElementDuel.module.css'

const SPARKS = 14

/**
 * Element-Duell im Kampf: Hat eine Seite den Element-Vorteil, fliegt ihr Symbol hinüber und platzt
 * mit Funken in der Element-Farbe über dem Gegner. Darunter steht, wer wen schlägt – und warum.
 */
export function ElementDuel({ battle }: { battle: Battle }) {
  const { advantage, fighters } = battle
  if (advantage === null) {
    const [a, b] = fighters.map((f) => ELEMENTS[f.unit.creature.element])
    return <p className={styles.caption}>{a.icon} {a === b ? 'Gleiches Element' : 'Anderer Kreis'} {b.icon} – kein Element-Vorteil</p>
  }
  const win = ELEMENTS[fighters[advantage].unit.creature.element], lose = ELEMENTS[fighters[1 - advantage].unit.creature.element]
  const flight = { '--from': advantage === 0 ? '22%' : '78%', '--to': advantage === 0 ? '78%' : '22%' } as CSSProperties
  return (
    <>
      <div className={styles.layer} style={flight} aria-hidden>
        <span className={styles.fly}>{win.icon}</span>
        <span className={styles.burst}>
          {Array.from({ length: SPARKS }, (_, k) => {
            const a = (k / SPARKS) * Math.PI * 2, d = 46 + (k % 3) * 18
            const spark = { '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, background: k % 2 ? win.color : win.light } as CSSProperties
            return <i key={k} style={spark} />
          })}
        </span>
      </div>
      <p className={styles.caption}>
        <b style={{ color: win.light }}>{win.icon} {win.name}</b> schlägt <b style={{ color: lose.light }}>{lose.name} {lose.icon}</b>
        <small>{MOTTO[fighters[advantage].unit.creature.element]}</small>
      </p>
    </>
  )
}
