import { useEffect, useState } from 'react'
import styles from './Die.module.css'

// Augen im 3×3-Raster (0 = oben links … 8 = unten rechts)
const PIPS: Record<number, number[]> = {
  1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
}

interface Props {
  value: number | null
  rolling: boolean
  disabled: boolean
  color: string
  onRoll: () => void
}

/** Großer Würfel zum Antippen – zeigt Augen, damit man die Würfelbilder lernt. */
export function Die({ value, rolling, disabled, color, onRoll }: Props) {
  const [spin, setSpin] = useState(1)
  useEffect(() => {
    if (!rolling) return
    const t = window.setInterval(() => setSpin((s) => (s % 6) + 1), 90)
    return () => window.clearInterval(t)
  }, [rolling])
  const face = rolling ? spin : value ?? 6
  return (
    <button type="button" className={`${styles.die} ${rolling ? styles.rolling : ''} ${!disabled ? styles.ready : ''}`}
      style={{ borderColor: color }} disabled={disabled} onClick={onRoll}
      aria-label={value && !rolling ? `Gewürfelt: ${value}` : 'Würfeln'}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={PIPS[face].includes(i) ? styles.pip : undefined} />
      ))}
    </button>
  )
}
