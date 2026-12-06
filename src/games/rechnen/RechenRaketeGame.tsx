import { useState } from 'react'
import type { GameProps } from '../sdk/types'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { RocketSetup } from './components/RocketSetup'
import type { RocketConfig } from './model/types'
import { RocketRound } from './modes/RocketRound'

/** Einstieg: Einstellungen → Runde. Jede Runde bekommt einen neuen key = frische Aufgaben. */
export default function RechenRaketeGame({ me, accounts, onFinish, onExit }: GameProps) {
  const [config, setConfig] = useState<RocketConfig | null>(null)
  const [lastConfig, setLastConfig] = useState<RocketConfig | null>(null)
  const [round, setRound] = useState(0)

  const start = (c: RocketConfig) => {
    setLastConfig(c)
    setConfig(c)
    setRound((r) => r + 1)
  }

  if (!config) {
    return (
      <PageLayout header={<TopBar title="🚀 Rechen-Rakete" back={onExit} />}>
        <RocketSetup me={me} accounts={accounts} initial={lastConfig} onStart={start} />
      </PageLayout>
    )
  }

  return (
    <RocketRound key={round} config={config} onFinish={onFinish}
      onAgain={() => setRound((r) => r + 1)} onSetup={() => setConfig(null)} onExit={onExit} />
  )
}
