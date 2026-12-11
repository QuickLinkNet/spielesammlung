import type { CSSProperties } from 'react'
import { portraitUrl } from '../../art'
import { ABILITIES } from '../../config/abilities'
import type { Creature } from '../../config/creatures'
import { ELEMENTS } from '../../config/elements'
import styles from './PickCard.module.css'

interface Props {
  creature: Creature
  /** Platz im Team (0 = Anführer) oder -1 */
  slot: number
  /** zuletzt angetippt */
  focused: boolean
  /** Team voll und nicht drin */
  full: boolean
  /** Online-Draft: hat schon der andere – ausgegraut */
  taken?: boolean
  onTap: (id: string) => void
}

const bars = (c: Creature) => [
  { icon: '⚡', value: c.tempo / 10, color: '#ffd34d' },
  { icon: '🌀', value: c.drall / 10, color: '#7fe3ff' },
]

/** Eine der 12 Karten in der Team-Wahl: Bild, Element, Werte, Fähigkeit; im Team mit Platz-Nummer bzw. Krone. */
export function PickCard({ creature, slot, focused, full, taken = false, onTap }: Props) {
  const e = ELEMENTS[creature.element], ability = ABILITIES[creature.ability]
  const picked = slot >= 0
  return (
    <button type="button" className={`${styles.card} ${picked ? styles.picked : ''} ${focused ? styles.focused : ''} ${(full || taken) && !picked ? styles.full : ''}`}
      style={{ '--el': e.color, '--light': e.light } as CSSProperties} onClick={() => onTap(creature.id)} aria-pressed={picked}
      aria-label={`${creature.name}, ${e.name}, Kraft ${creature.kraft}, Fähigkeit ${ability.name}${picked ? `, Platz ${slot + 1}` : ''}${taken ? ', schon vergeben' : ''}`}>
      <span className={styles.element}>{e.icon}</span>
      {picked && <span className={styles.slot}>{slot === 0 ? '👑' : slot + 1}</span>}
      <img className={styles.portrait} src={portraitUrl(creature)} alt="" draggable={false} />
      <b className={styles.name}>{creature.name}</b>
      <b className={styles.power} title="Kraft">💪 {creature.kraft}</b>
      <span className={styles.ability}>{ability.icon} {ability.name}</span>
      <span className={styles.bars}>
        {bars(creature).map((b) => (
          <span key={b.icon} className={styles.bar}>
            {b.icon}<i><s style={{ width: `${Math.round(Math.min(1, Math.max(0.05, b.value)) * 100)}%`, background: b.color }} /></i>
          </span>
        ))}
      </span>
    </button>
  )
}
