import { useState } from 'react'
import type { GameProps } from '../sdk/types'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { MemorySetup } from './components/MemorySetup'
import type { MemoryConfig } from './model/types'
import { LocalMemory } from './modes/LocalMemory'
import { OnlineMemory } from './online/OnlineMemory'

/** Einstieg: Einstellungen → am selben Tablet oder online. */
export default function MemoryGame({ me, accounts, onFinish, onExit }: GameProps) {
  const [config, setConfig] = useState<MemoryConfig | null>(null)
  const [lastConfig, setLastConfig] = useState<MemoryConfig | null>(null)
  const [round, setRound] = useState(0)

  const start = (c: MemoryConfig) => {
    setLastConfig(c)
    setConfig(c)
    setRound((r) => r + 1)
  }

  if (!config) {
    return (
      <PageLayout header={<TopBar title="🃏 Memory" back={onExit} />}>
        <MemorySetup me={me} accounts={accounts} initial={lastConfig} onStart={start} />
      </PageLayout>
    )
  }

  if (config.mode === 'online') {
    return <OnlineMemory me={me} accounts={accounts} config={config} onBack={() => setConfig(null)} onExit={onExit} />
  }

  // Neuer key = frisch gemischtes Brett.
  return (
    <LocalMemory key={round} config={config} onFinish={onFinish}
      onAgain={() => setRound((r) => r + 1)} onSetup={() => setConfig(null)} onExit={onExit} />
  )
}
