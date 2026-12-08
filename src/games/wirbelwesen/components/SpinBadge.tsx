import { SPIN_NAMES } from '../config/tricks'
import { SpinIcon } from './SpinIcon'
import styles from './SpinBadge.module.css'

/** Zeigt, welche Drall-Stufe der Gegner gerade eingestellt hat (kurz vor seinem Wurf). */
export function SpinBadge({ name, step }: { name: string; step: number }) {
  return (
    <div className={styles.badge} role="status" aria-label={`${name}: Drall ${SPIN_NAMES[step]}`}>
      <span className={styles.icon}><SpinIcon step={step} size={30} /></span>
      <span><small>{name}</small><b>{SPIN_NAMES[step]}</b></span>
    </div>
  )
}
