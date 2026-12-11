import { portraitUrl } from '../../art'
import { creatureById, TEAM_SIZE } from '../../config/creatures'
import type { Team } from '../../model/teams'
import styles from './TeamSlots.module.css'

/** Die drei Plätze unten: Platz 1 = Anführer (Krone). Ein anderes Wesen antippen = es wird Anführer. */
export function TeamSlots({ team, onLead }: { team: Team; onLead: (id: string) => void }) {
  return (
    <div className={styles.slots} data-tut="plaetze" aria-label="Dein Team">
      {Array.from({ length: TEAM_SIZE }, (_, k) => {
        const id = team[k], c = id ? creatureById(id) : null
        return (
          <button key={k} type="button" className={`${styles.slot} ${k === 0 ? styles.leader : ''} ${c ? '' : styles.empty}`}
            disabled={!c || k === 0} onClick={() => id && onLead(id)}
            aria-label={c ? `${c.name}${k === 0 ? ', Anführer' : ' – antippen: wird Anführer'}` : `Platz ${k + 1} frei`}>
            <span className={styles.mark}>{k === 0 ? '👑' : k + 1}</span>
            {c ? <img key={id} className={styles.pop} src={portraitUrl(c)} alt="" draggable={false} /> : <span className={styles.hole}>?</span>}
            <small>{c ? c.name : k === 0 ? 'Anführer' : 'frei'}</small>
            {c && k > 0 && <span className={styles.promote} aria-hidden>👑?</span>}
          </button>
        )
      })}
    </div>
  )
}
