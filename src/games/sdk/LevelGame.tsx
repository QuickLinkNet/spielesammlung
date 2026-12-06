import { useState } from 'react'
import type { ReactNode } from 'react'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { LevelSetup } from './LevelSetup'
import type { LevelConfig, LevelSetupOptions } from './LevelSetup'
import type { GameProps } from './types'

export interface RoundControls {
  onAgain: () => void
  onSetup: () => void
  onExit: () => void
  onFinish: GameProps['onFinish']
}

interface Props<L extends string> extends GameProps {
  title: string
  setup: LevelSetupOptions<L>
  /** Eine Runde; bekommt bei "Nochmal" einen neuen key = frische Aufgaben */
  renderRound: (config: LevelConfig<L>, controls: RoundControls) => ReactNode
}

/** Gerüst für Stufen-Spiele: Einstellungen → Runde → Nochmal/Einstellungen/Andere Spiele. */
export function LevelGame<L extends string>({ title, setup, renderRound, me, accounts, onFinish, onExit }: Props<L>) {
  const [config, setConfig] = useState<LevelConfig<L> | null>(null)
  const [lastConfig, setLastConfig] = useState<LevelConfig<L> | null>(null)
  const [round, setRound] = useState(0)

  if (!config) {
    return (
      <PageLayout header={<TopBar title={title} back={onExit} />}>
        <LevelSetup {...setup} me={me} accounts={accounts} initial={lastConfig}
          onStart={(c) => { setLastConfig(c); setConfig(c); setRound((r) => r + 1) }} />
      </PageLayout>
    )
  }

  const controls: RoundControls = { onAgain: () => setRound((r) => r + 1), onSetup: () => setConfig(null), onExit, onFinish }
  return <div key={round} style={{ display: 'contents' }}>{renderRound(config, controls)}</div>
}
