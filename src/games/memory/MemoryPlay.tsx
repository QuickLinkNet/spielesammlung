import { useEffect } from 'react'
import type { PlayerResult } from '../../core/types'
import { BigButton } from '../../components/atoms/BigButton'
import { useMemoryGame } from './useMemoryGame'
import { MemoryBoard } from './MemoryBoard'
import { MemoryHud, MemoryResult, winnersOf } from './MemoryHud'
import type { MemoryConfig } from './MemorySetup'

interface Props {
  config: MemoryConfig
  onFinish: (results: PlayerResult[], effort?: number) => void
  onAgain: () => void
  onSetup: () => void
  onExit: () => void
}

/** Memory am selben Tablet. */
export function MemoryPlay({ config, onFinish, onAgain, onSetup, onExit }: Props) {
  const { players, deck, level } = config
  const game = useMemoryGame(deck.faces, level.pairs, players.map((p) => p.id))

  useEffect(() => {
    if (!game.finished) return
    const winners = winnersOf(players, game.scores)
    onFinish(players.map((p) => ({ userId: p.id, score: game.scores[p.id], won: winners.includes(p.id) })), game.moves)
  }, [game.finished]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="page memory memory--play">
      <MemoryHud players={players} scores={game.scores} turnUserId={game.turnUserId} moves={game.moves} onBack={onSetup} />
      <MemoryBoard cards={game.cards} open={game.open} colsPortrait={level.colsPortrait} colsLandscape={level.colsLandscape}
        players={players} onFlip={game.flip} />
      {game.finished && (
        <MemoryResult players={players} scores={game.scores} moves={game.moves}>
          <BigButton size="lg" color="#3bd6a6" onClick={onAgain}>Nochmal 🔁</BigButton>
          <BigButton variant="soft" onClick={onSetup}>Einstellungen</BigButton>
          <BigButton variant="soft" onClick={onExit}>Andere Spiele</BigButton>
        </MemoryResult>
      )}
    </main>
  )
}
