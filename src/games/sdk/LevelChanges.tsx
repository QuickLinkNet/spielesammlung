import { useEffect } from 'react'
import { playSound } from '../../core/sound'
import type { User } from '../../core/types'
import type { LevelChange } from './progression'
import styles from './LevelChanges.module.css'

interface Props {
  changes: LevelChange[]
  users: User[]
  levels: readonly { id: string; label: string }[]
}

/** Auf dem Siegerbildschirm: wer eine neue Stufe erreicht hat (oder nächstes Mal leichter übt). */
export function LevelChanges({ changes, users, levels }: Props) {
  const levelUp = changes.some((c) => c.direction === 'up')
  useEffect(() => { if (levelUp) playSound('levelUp') }, [levelUp])
  if (changes.length === 0) return null
  const labelOf = (id: string) => levels.find((l) => l.id === id)?.label ?? id
  return (
    <ul className={styles.list}>
      {changes.map((c) => {
        const name = users.find((u) => u.id === c.userId)?.name ?? ''
        return c.direction === 'up'
          ? <li key={c.userId} className={styles.up}>🎉 {name} erreicht die nächste Stufe: <b>{labelOf(c.to)}</b>!</li>
          : <li key={c.userId} className={styles.down}>💪 {name} übt nächstes Mal <b>{labelOf(c.to)}</b>.</li>
      })}
    </ul>
  )
}
