import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { Button } from '../../../components/atoms/Button'
import { TopBar } from '../../../components/organisms/TopBar'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { MemoryRoom } from './useRoom'
import styles from './Online.module.css'

interface Props {
  room: MemoryRoom
  players: User[]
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

export function WaitingRoom({ room, players, isHost, hostName, busy, error, onStart, onBack, onLeave }: Props) {
  const enough = players.length >= 2
  return (
    <PageLayout width="narrow" header={<TopBar title="Warteraum" back={onBack} />}>
      <div className={styles.lobby}>
        <h2 className={styles.heading}>{room.deckLabel} · {room.pairs * 2} Karten</h2>
        <ul className={styles.seats} aria-label="Mitspieler">
          {players.map((p) => (
            <li key={p.id} className={styles.seat} style={{ '--pc': p.color } as CSSProperties}>
              <Avatar user={p} size={80} />
              <b>{p.name}</b>
            </li>
          ))}
          {players.length < 4 && <li className={`${styles.seat} ${styles.empty}`} aria-label="freier Platz">❔</li>}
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
