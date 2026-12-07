import { useState } from 'react'
import type { User } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import { TREASURES, randomTreasures } from '../model/map'
import { TreasureMap } from './TreasureMap'
import styles from './Hunt.module.css'

interface Props {
  user: User
  /** Zwei Kinder an einem Tablet: erst wegschauen lassen */
  cover: boolean
  /** Online: Verstecke sind unterwegs zum Server */
  busy?: boolean
  onDone: (treasures: number[]) => void
}

/** Schätze verstecken: Felder antippen (oder zufällig) – der andere schaut weg. */
export function HideStep({ user, cover, busy = false, onDone }: Props) {
  const [ready, setReady] = useState(!cover)
  const [picked, setPicked] = useState<number[]>([])
  if (!ready) {
    return (
      <div className={styles.cover}>
        <span className={styles.big} aria-hidden>🙈</span>
        <span className={styles.coverAvatar} style={{ background: user.color }} aria-hidden>{user.avatar}</span>
        <h2>Gib das Tablet an {user.name}!</h2>
        <p>Alle anderen schauen weg – {user.name} versteckt jetzt die Schätze.</p>
        <Button size="lg" onClick={() => setReady(true)}>Ich bin {user.name} – los!</Button>
      </div>
    )
  }
  const toggle = (c: number) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : p.length < TREASURES ? [...p, c] : p))
  return (
    <div className={styles.wrap}>
      <p className={styles.note}>
        <span className={styles.avatar} style={{ background: user.color }} aria-hidden>{user.avatar}</span>
        <span><b style={{ color: user.color }}>{user.name}</b>, versteck {TREASURES} Schätze: {picked.length}/{TREASURES} 💰</span>
      </p>
      <TreasureMap render={(c) => (picked.includes(c) ? '💰' : null)} canTap={() => true} onTap={toggle} />
      <div className={styles.buttons}>
        <Button variant="soft" onClick={() => setPicked(randomTreasures())}>Zufällig 🎲</Button>
        <Button size="lg" color="var(--color-success)" disabled={busy || picked.length < TREASURES} onClick={() => onDone(picked)}>Fertig versteckt ✅</Button>
      </div>
    </div>
  )
}
