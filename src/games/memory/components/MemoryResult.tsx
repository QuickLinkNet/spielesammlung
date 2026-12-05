import type { ReactNode } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { WinnerOverlay } from '../../../components/organisms/WinnerOverlay'
import styles from './MemoryResult.module.css'

interface Props {
  players: User[]
  scores: Record<number, number>
  moves: number
  children: ReactNode
}

export function MemoryResult({ players, scores, moves, children }: Props) {
  const best = Math.max(...players.map((p) => scores[p.id] ?? 0))
  const winners = players.length > 1 ? players.filter((p) => (scores[p.id] ?? 0) === best) : players
  const title = players.length === 1 ? `Super, ${players[0].name}!`
    : winners.length > 1 ? 'Unentschieden – ihr seid alle super!' : `${winners[0].name} gewinnt!`
  return (
    <WinnerOverlay>
      <div className={styles.avatars}>{winners.map((w) => <Avatar key={w.id} user={w} size={92} />)}</div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.detail}>
        {players.length > 1 ? players.map((p) => `${p.name}: ${scores[p.id] ?? 0} ${(scores[p.id] ?? 0) === 1 ? 'Paar' : 'Paare'}`).join(' · ')
          : `Alle Paare in ${moves} Zügen gefunden.`}
      </p>
      <div className={styles.actions}>{children}</div>
    </WinnerOverlay>
  )
}
