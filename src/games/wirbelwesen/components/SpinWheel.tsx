import { SPIN_NAMES, SPIN_STEPS } from '../config/tricks'
import { SpinIcon } from './SpinIcon'
import styles from './SpinWheel.module.css'

interface Props {
  /** gewählte Stufe (Index in SPIN_STEPS) */
  step: number
  /** eigener Zug, noch nicht gegriffen */
  enabled: boolean
  /** gerade am Ziehen/Werfen: Rad zeigt 🔒 */
  locked: boolean
  onStep: (step: number) => void
}

const Chevron = ({ left }: { left?: boolean }) => (
  <svg viewBox="0 0 24 24" width={26} height={26} aria-hidden focusable="false">
    <path d={left ? 'M15 4 L7 12 L15 20' : 'M9 4 L17 12 L9 20'} fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * Drall-Rad: vor dem Greifen eine von 5 Stufen wählen – direkt antippen oder mit den Pfeilen.
 * Die Stufe bleibt für die Partie gemerkt. Große Tasten (≥ 56 px), beim Ziehen gesperrt.
 */
export function SpinWheel({ step, enabled, locked, onStep }: Props) {
  const last = SPIN_STEPS.length - 1
  return (
    <div className={`${styles.wheel} ${locked ? styles.locked : ''}`} data-tut="rad" role="group" aria-label={`Drall: ${SPIN_NAMES[step]}`}>
      <span className={styles.title}>{locked ? '🔒 ' : ''}Drall</span>
      <button type="button" className={`${styles.key} ${styles.arrow}`} disabled={!enabled || step <= 0}
        onClick={() => onStep(step - 1)} aria-label="Drall mehr nach links"><Chevron left /></button>
      {SPIN_STEPS.map((_, k) => (
        <button key={k} type="button" className={`${styles.key} ${k === step ? styles.on : ''}`} disabled={!enabled}
          onClick={() => onStep(k)} aria-pressed={k === step} aria-label={`Drall ${SPIN_NAMES[k]}`} title={SPIN_NAMES[k]}>
          <SpinIcon step={k} />
        </button>
      ))}
      <button type="button" className={`${styles.key} ${styles.arrow}`} disabled={!enabled || step >= last}
        onClick={() => onStep(step + 1)} aria-label="Drall mehr nach rechts"><Chevron /></button>
    </div>
  )
}
