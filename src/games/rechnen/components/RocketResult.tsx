import type { ReactNode } from 'react'
import type { User } from '../../../core/types'
import { GameResult } from '../../../components/organisms/GameResult'
import { winnersOf } from '../../sdk/winners'

interface Props {
  players: User[]
  scores: Record<number, number>
  mistakes: number
  extra?: ReactNode
  children: ReactNode
}

export function RocketResult({ players, scores, mistakes, extra, children }: Props) {
  const winners = winnersOf(players, scores)
  const title = players.length === 1 ? `Gelandet, ${players[0].name}! 🌕`
    : winners.length > 1 ? 'Gleichzeitig am Mond – super!' : `${winners[0].name} ist zuerst am Mond!`
  const detail = players.length > 1
    ? players.map((p) => `${p.name}: ${scores[p.id] ?? 0} richtig`).join(' · ')
    : mistakes === 0 ? 'Alles richtig – wow!' : `${scores[players[0].id] ?? 0} richtig, ${mistakes}× daneben.`
  return <GameResult winners={winners} title={title} detail={detail} extra={extra}>{children}</GameResult>
}
