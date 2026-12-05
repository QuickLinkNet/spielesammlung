import { useRef, useState } from 'react'
import type { GameProps } from '../../core/types'
import { TopBar } from '../../components/organisms/TopBar'
import { MemorySetup } from './MemorySetup'
import type { MemoryConfig } from './MemorySetup'
import { MemoryPlay } from './MemoryPlay'
import { OnlineMemory } from './online/OnlineMemory'
import './memory.css'

export default function MemoryGame({ me, accounts, onFinish, onExit }: GameProps) {
  const [config, setConfig] = useState<MemoryConfig | null>(null)
  const [round, setRound] = useState(0)
  const reported = useRef(-1)

  if (!config) {
    return (
      <main className="page memory">
        <TopBar title="🃏 Memory" backTo="/spiele" />
        <MemorySetup me={me} accounts={accounts} onStart={(c) => { setConfig(c); setRound((r) => r + 1) }} />
      </main>
    )
  }

  if (config.mode === 'online') {
    return <OnlineMemory me={me} accounts={accounts} config={config} onBack={() => setConfig(null)} onExit={onExit} />
  }

  // Jede Runde hat einen eigenen key (frisch gemischt) und wird genau einmal gespeichert.
  return (
    <MemoryPlay
      key={round}
      config={config}
      onFinish={(results, effort) => {
        if (reported.current === round) return
        reported.current = round
        onFinish(results, effort)
      }}
      onAgain={() => setRound((r) => r + 1)}
      onSetup={() => setConfig(null)}
      onExit={onExit}
    />
  )
}
