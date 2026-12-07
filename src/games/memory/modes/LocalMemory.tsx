import { useEffect, useRef } from 'react'
import type { PlayerResult } from '../../../core/types'
import { toResults } from '../../sdk/winners'
import { Button } from '../../../components/atoms/Button'
import { PageLayout } from '../../../components/templates/PageLayout'
import { useLocalMemory } from '../model/useLocalMemory'
import type { MemoryConfig } from '../model/types'
import { MemoryBoard } from '../components/MemoryBoard'
import { MemoryHud } from '../components/MemoryHud'
import { MemoryResult } from '../components/MemoryResult'
import { memoryAwards } from '../model/stickers'
import { RoundStickers } from '../../../stickers/RoundStickers'

interface Props {
  config: MemoryConfig
  onFinish: (results: PlayerResult[], effort?: number) => void
  onAgain: () => void
  onSetup: () => void
  onExit: () => void
}

/** Memory allein am Tablet. Jede Runde wird genau einmal gespeichert. */
export function LocalMemory({ config, onFinish, onAgain, onSetup, onExit }: Props) {
  const { players, deck, level } = config
  const game = useLocalMemory(deck.faces, level.pairs, players.map((p) => p.id))
  const reported = useRef(false)

  useEffect(() => {
    if (!game.finished || reported.current) return
    reported.current = true
    onFinish(toResults(players, game.scores), game.moves)
  }, [game.finished, game.scores, game.moves, players, onFinish])

  return (
    <PageLayout width="full" header={
      <MemoryHud players={players} scores={game.scores} turnUserId={game.turnUserId} moves={game.moves} onBack={onSetup} />
    }>
      <MemoryBoard view={game} level={level} players={players} active={!game.finished} onFlip={game.flip} />
      {game.finished && (
        <MemoryResult players={players} scores={game.scores} moves={game.moves}
          extra={<RoundStickers gameId="memory" awards={memoryAwards(players, game.scores, game.moves, level.pairs)} users={players} />}>
          <Button size="lg" color="var(--color-success)" onClick={onAgain}>Nochmal 🔁</Button>
          <Button variant="soft" onClick={onSetup}>⚙️ Einstellungen</Button>
          <Button variant="soft" onClick={onExit}>🏠 Andere Spiele</Button>
        </MemoryResult>
      )}
    </PageLayout>
  )
}
