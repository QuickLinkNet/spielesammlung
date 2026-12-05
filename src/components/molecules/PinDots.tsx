import styles from './PinDots.module.css'

interface Props {
  length: number
  filled: number
  /** Zähler: jede Änderung lässt die Punkte wackeln (falsche PIN) */
  shake?: number
}

export function PinDots({ length, filled, shake = 0 }: Props) {
  return (
    <div key={shake} className={`${styles.dots} ${shake ? styles.shake : ''}`} aria-label={`${filled} von ${length} Ziffern`}>
      {Array.from({ length }, (_, i) => (
        <span key={i} className={`${styles.dot} ${i < filled ? styles.filled : ''}`} />
      ))}
    </div>
  )
}
