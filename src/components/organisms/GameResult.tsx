import type { ReactNode } from 'react'
import type { User } from '../../core/types'
import { Avatar } from '../atoms/Avatar'
import { WinnerOverlay } from './WinnerOverlay'
import styles from './GameResult.module.css'

interface Props {
  winners: User[]
  title: string
  detail: string
  /** Knöpfe: Nochmal, Einstellungen, Andere Spiele … */
  children: ReactNode
}

/** Einheitlicher Siegerbildschirm für alle Spiele. */
export function GameResult({ winners, title, detail, children }: Props) {
  return (
    <WinnerOverlay>
      <div className={styles.avatars}>{winners.map((w) => <Avatar key={w.id} user={w} size={92} />)}</div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.detail}>{detail}</p>
      <div className={styles.actions}>{children}</div>
    </WinnerOverlay>
  )
}
