import type { ShotResult } from '../model/shot'
import styles from './ShotTrack.module.css'

interface Props {
  shots: number
  results: ShotResult[]
  bonus: number
}

/** Große Ball-Reihe: volle Bälle = noch übrig, grün = Tor, blass = vorbei. Rechts die Extra-Sterne. */
export function ShotTrack({ shots, results, bonus }: Props) {
  const left = shots - results.length
  return (
    <div className={styles.track} aria-label={`Noch ${left} Schüsse, ${results.filter((r) => r.outcome === 'tor').length} Tore`}>
      <ol className={styles.balls}>
        {Array.from({ length: shots }, (_, i) => {
          const r = results[i]
          const cls = !r ? styles.ready : r.outcome === 'tor' ? styles.goal : styles.miss
          return <li key={i} className={`${styles.ball} ${cls}`} aria-hidden>{r?.bonus ? '⭐' : '⚽'}</li>
        })}
      </ol>
      {bonus > 0 && <span className={styles.bonus}>⭐ × {bonus}</span>}
    </div>
  )
}
