import type { CSSProperties } from 'react'
import { portraitUrl } from '../art'
import { SCORING } from '../config/balance'
import { ELEMENTS } from '../config/elements'
import { handPower } from '../model/oracle'
import type { Unit } from '../model/types'
import styles from './CreatureCard.module.css'

interface Props {
  unit: Unit
  selected: boolean
  tip: boolean
  /** Antippen erlaubt (eigener Zug, Wesen in der Hand) */
  enabled: boolean
  onSelect: (slot: number) => void
}

const bars = (u: Unit) => [
  { icon: '⚡', label: 'Tempo', value: u.creature.tempo / 10, color: '#ffd34d' },
  { icon: '🌀', label: 'Drall', value: u.creature.drall / 10, color: '#7fe3ff' },
]

/** Ein Wesen in der Hand: Bild, Element, Herzen, Kraft als Zahl (inkl. müde), Tempo/Drall als Balken; goldener „Tipp!“. */
export function CreatureCard({ unit, selected, tip, enabled, onSelect }: Props) {
  const { creature, hp, home } = unit
  const e = ELEMENTS[creature.element]
  const state = hp <= 0 ? styles.ko : !home ? styles.away : ''
  const power = handPower(unit)
  const hearts = '❤️'.repeat(Math.max(0, hp)) + '🖤'.repeat(Math.max(0, SCORING.hearts - hp))
  return (
    <button type="button" className={`${styles.card} ${selected && home && hp > 0 ? styles.selected : ''} ${state}`}
      style={{ '--el': e.color } as CSSProperties} disabled={!enabled} onClick={() => onSelect(unit.slot)}
      aria-pressed={selected} aria-label={`${creature.name}${unit.slot === 0 ? ' (Anführer)' : ''}, ${e.name}, Kraft ${power.value}, ${hp} Herzen${home ? '' : ', auf dem Feld'}`}>
      {tip && <span className={styles.tip}>Tipp!</span>}
      {unit.slot === 0 && <span className={styles.crown} title="Anführer">👑</span>}
      <span className={styles.element} title={e.name}>{e.icon}</span>
      <span className={styles.hearts}>{hearts}</span>
      <img className={styles.portrait} src={portraitUrl(creature)} alt="" draggable={false} />
      <b className={styles.name}>{creature.name}</b>
      <span className={styles.powerRow}>
        <b className={styles.power} title="Kraft (im Kampf zählen dazu noch die Boni)">💪 {power.value}</b>
        {power.tired > 0 && <span className={styles.chip} title="müde: weniger Kraft je fehlendem Herz">😴 −{power.tired}</span>}
      </span>
      <span className={styles.bars}>
        {bars(unit).map((b) => (
          <span key={b.label} className={styles.bar} title={b.label}>
            {b.icon}<i><s style={{ width: `${Math.round(Math.min(1, Math.max(0.05, b.value)) * 100)}%`, background: b.color }} /></i>
          </span>
        ))}
      </span>
    </button>
  )
}
