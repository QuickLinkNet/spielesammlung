import { useRef, useState } from 'react'
import type { GameProps } from '../../core/types'
import { TopBar } from '../../components/organisms/TopBar'
import { MemorySetup } from './MemorySetup'
import type { MemoryConfig } from './MemorySetup'
import { MemoryPlay } from './MemoryPlay'
import './memory.css'

export default function MemoryGame({ player, allPlayers, onFinish, onExit }: GameProps) {
  const [config, setConfig] = useState<MemoryConfig | null>(null)
  const [round, setRound] = useState(0)
  const reported = useRef(-1)

  // Jede Runde hat eigenen key (frisch gemischt) und wird genau einmal gewertet.

  if (!config) {
    return (
      <main className="page memory">
        <TopBar title="🃏 Memory" backTo="/spiele" />
        <MemorySetup player={player} allPlayers={allPlayers} onStart={(c) => { setConfig(c); setRound((r) => r + 1) }} />
      </main>
    )
  }

  return (
    <MemoryPlay
      key={round}
      config={config}
      onFinish={(result) => {
        if (reported.current === round) return
        reported.current = round
        onFinish(result, config.players.map((p) => p.id))
      }}
      onAgain={() => setRound((r) => r + 1)}
      onSetup={() => setConfig(null)}
      onExit={onExit}
    />
  )
}
