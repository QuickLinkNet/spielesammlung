import type { Unit } from '../model/types'
import { CreatureCard } from './CreatureCard'
import styles from './MatchScreen.module.css'

interface Props {
  units: Unit[]
  selected: number
  tip: number | null
  /** dein Zug: Wesen in der Hand dürfen gewählt werden */
  myTurn: boolean
  onSelect: (slot: number) => void
}

/** Deine Wesen unten: eins wählen, dann aufs Feld ziehen und werfen. */
export function CreatureTray({ units, selected, tip, myTurn, onSelect }: Props) {
  return (
    <nav className={styles.tray} data-tut="wesen" aria-label="Deine Wesen">
      {units.map((u) => (
        <CreatureCard key={u.slot} unit={u} selected={selected === u.slot} tip={tip === u.slot}
          enabled={myTurn && u.home && u.hp > 0} onSelect={onSelect} />
      ))}
    </nav>
  )
}
