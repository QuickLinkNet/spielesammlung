import type { ReactNode } from 'react'
import type { User } from '../../../core/types'
import { GameResult } from '../../../components/organisms/GameResult'
import type { StickerGift } from '../../../stickers/give'
import { StickerGifts } from '../../../stickers/StickerGifts'
import { LevelChanges } from '../LevelChanges'
import type { LevelChange } from '../progression'

interface Props {
  me: User
  players: User[]
  solved: number[]
  goal: number
  winnerId: number | null
  changes: LevelChange[]
  gifts: StickerGift[] | null
  levels: readonly { id: string; label: string }[]
  children: ReactNode
}

/** Duell-Ende: wer war zuerst da, wie weit kamen die anderen – und die eigene Stufe + Sticker. */
export function DuelResult({ me, players, solved, goal, winnerId, changes, gifts, levels, children }: Props) {
  const winner = players.find((p) => p.id === winnerId) ?? null
  const ranking = players.map((p, i) => ({ p, n: solved[i] ?? 0 })).sort((a, b) => b.n - a.n)
  return (
    <GameResult winners={winner ? [winner] : players}
      title={winner ? `${winner.id === me.id ? 'Du bist' : `${winner.name} ist`} zuerst am Ziel! 🏁` : 'Alle sind angekommen!'}
      detail={ranking.map(({ p, n }) => `${p.avatar} ${p.name} ${n}/${goal}`).join(' · ')}
      extra={<>
        <LevelChanges changes={changes} users={[me]} levels={levels} />
        <StickerGifts gifts={gifts} users={[me]} />
      </>}>
      {children}
    </GameResult>
  )
}
