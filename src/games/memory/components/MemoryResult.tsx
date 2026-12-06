import type { ReactNode } from 'react'
import type { User } from '../../../core/types'
import { GameResult } from '../../../components/organisms/GameResult'
import { winnersOf } from '../../sdk/winners'

interface Props {
  players: User[]
  scores: Record<number, number>
  moves: number
  /** z. B. neue Sticker */
  extra?: ReactNode
  children: ReactNode
}

const pairs = (n: number) => `${n} ${n === 1 ? 'Paar' : 'Paare'}`

export function MemoryResult({ players, scores, moves, extra, children }: Props) {
  const winners = winnersOf(players, scores)
  const title = players.length === 1 ? `Super, ${players[0].name}!`
    : winners.length > 1 ? 'Unentschieden – ihr seid alle super!' : `${winners[0].name} gewinnt!`
  const detail = players.length > 1 ? players.map((p) => `${p.name}: ${pairs(scores[p.id] ?? 0)}`).join(' · ')
    : `Alle Paare in ${moves} Zügen gefunden.`
  return <GameResult winners={winners} title={title} detail={detail} extra={extra}>{children}</GameResult>
}
