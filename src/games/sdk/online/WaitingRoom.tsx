import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { Button } from '../../../components/atoms/Button'
import { TopBar } from '../../../components/organisms/TopBar'
import { PageLayout } from '../../../components/templates/PageLayout'
import styles from './Online.module.css'

interface Props {
  /** z. B. "Tiere · 12 Karten" */
  heading: string
  players: User[]
  maxSeats: number
  isHost: boolean
  hostName: string
  busy: boolean
  error: string | null
  onStart: () => void
  /** Zurück in die Lobby – der Platz bleibt frei gehalten */
  onBack: () => void
  /** Spiel wirklich verlassen */
  onLeave: () => void
}

/** Warteraum für jedes Online-Spiel: wer ist schon da, Gastgeber startet. */
export function WaitingRoom({ heading, players, maxSeats, isHost, hostName, busy, error, onStart, onBack, onLeave }: Props) {
  const enough = players.length >= 2
  return (
    <PageLayout width="narrow" header={<TopBar title="Warteraum" back={onBack} />}>
      <div className={styles.lobby}>
        <h2 className={styles.heading}>{heading}</h2>
        <ul className={styles.seats} aria-label="Mitspieler">
          {players.map((p) => (
            <li key={p.id} className={styles.seat} style={{ '--pc': p.color } as CSSProperties}>
              <Avatar user={p} size={80} />
              <b>{p.name}</b>
            </li>
          ))}
          {players.length < maxSeats && <li className={`${styles.seat} ${styles.empty}`} aria-label="freier Platz">❔</li>}
        </ul>
        {isHost ? (
          <Button size="lg" color="var(--color-success)" disabled={!enough || busy} onClick={onStart}>
            {enough ? "Los geht's! ▶" : 'Warte auf Mitspieler …'}
          </Button>
        ) : (
          <p className={styles.hint}>Warte, bis {hostName} startet …</p>
        )}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <Button variant="soft" onClick={onLeave}>{isHost ? 'Spiel schließen' : 'Spiel verlassen'}</Button>
      </div>
    </PageLayout>
  )
}
