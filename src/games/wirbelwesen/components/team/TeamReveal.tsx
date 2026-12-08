import type { CSSProperties } from 'react'
import { Button } from '../../../../components/atoms/Button'
import { portraitUrl } from '../../art'
import { creatureById } from '../../config/creatures'
import { ELEMENTS } from '../../config/elements'
import { counterIndex } from '../../model/teams'
import type { Team } from '../../model/teams'
import styles from './TeamReveal.module.css'

interface Props {
  mine: Team
  owlTeam: Team
  owlName: string
  /** schlaue Eule: kontert sichtbar */
  clever: boolean
  thinking: boolean
  shown: number
  done: boolean
  onGo: () => void
}

/** Eine Karte in der Enthüllung – mit „schlägt …“, wenn ihr Element ein Wesen der anderen Seite schlägt. */
function Mini({ id, foes, lead, hot }: { id: string; foes: Team; lead: boolean; hot: boolean }) {
  const c = creatureById(id), e = ELEMENTS[c.element], k = counterIndex(c.element, foes)
  return (
    <div className={`${styles.mini} ${hot && k !== null ? styles.hot : ''}`} style={{ '--el': e.color } as CSSProperties}>
      {lead && <span className={styles.crown}>👑</span>}
      <img src={portraitUrl(c)} alt="" draggable={false} />
      <b>{e.icon} {c.name}</b>
      {k !== null && <small>schlägt {creatureById(foes[k]).name}</small>}
    </div>
  )
}

/** Teams enthüllt: du gegen die Eule. Sie überlegt („Hmm… 🦉“), dann springen ihre Karten nacheinander herein. */
export function TeamReveal({ mine, owlTeam, owlName, clever, thinking, shown, done, onGo }: Props) {
  return (
    <section className={styles.reveal} aria-live="polite">
      <h2>Dein Team</h2>
      <div className={styles.row}>{mine.map((id, k) => <Mini key={id} id={id} foes={owlTeam} lead={k === 0} hot={done} />)}</div>
      <span className={styles.vs}>VS</span>
      <h2>{owlName}</h2>
      {thinking ? (
        <p className={styles.bubble}>{clever ? 'Hmm… 🦉 Wen schlage ich?' : 'Mal sehen… 🦉'}</p>
      ) : (
        <div className={styles.row}>
          {owlTeam.slice(0, shown).map((id, k) => <Mini key={id} id={id} foes={mine} lead={k === 0} hot={clever} />)}
        </div>
      )}
      <Button size="lg" color="var(--color-success)" disabled={!done} onClick={onGo} className={done ? styles.go : ''}>In die Arena! 🌀</Button>
    </section>
  )
}
