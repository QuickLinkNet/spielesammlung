import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { COLS, GOAL, STARS, TRACK, cellOf } from '../model/race'
import type { Positions } from '../model/race'
import styles from './RaceBoard.module.css'

interface Props {
  pos: Positions
  users: User[]
  /** Figuren des aktuellen Spielers, die man antippen darf */
  choosable: number[]
  turn: number
  onChoose: (fig: number) => void
}

/** Die Schlangen-Strecke mit Zahlen 1–30, Sternen und allen Figuren. */
export function RaceBoard({ pos, users, choosable, turn, onChoose }: Props) {
  return (
    <div className={styles.board} style={{ '--cols': COLS, '--rows': Math.ceil(TRACK / COLS) } as CSSProperties}>
      {Array.from({ length: TRACK }, (_, field) => {
        const { row, col } = cellOf(field)
        const here = pos.flatMap((figs, p) => figs.flatMap((f, fig) => (f === field ? [{ p, fig }] : [])))
        const kind = field === 0 ? styles.start : field === GOAL ? styles.goal : STARS.includes(field) ? styles.star : ''
        // Die ganze Zelle ist Tippfläche – kleine Figuren sind auf dem Handy sonst schwer zu treffen.
        const pick = here.find(({ p, fig }) => p === turn && choosable.includes(fig))
        return (
          <div key={field} className={`${styles.field} ${kind}`} style={{ gridRow: row + 1, gridColumn: col + 1 }}
            onClick={pick ? () => onChoose(pick.fig) : undefined}>
            <span className={styles.label}>{field === 0 ? '🏁' : field === GOAL ? '🏆' : STARS.includes(field) ? '⭐' : field}</span>
            <div className={`${styles.tokens} ${here.length > 4 ? styles.many : ''}`}>
              {here.map(({ p, fig }) => {
                const can = p === turn && choosable.includes(fig)
                return (
                  <button key={`${p}-${fig}`} type="button" disabled={!can} onClick={(e) => { e.stopPropagation(); onChoose(fig) }}
                    className={`${styles.token} ${can ? styles.choose : ''}`} style={{ background: users[p].color }}
                    aria-label={`${users[p].name}, Figur ${fig + 1}${can ? ' – antippen zum Ziehen' : ''}`}>
                    {users[p].avatar}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
