import { useState } from 'react'
import type { User } from '../../../core/types'
import type { MemoryConfig } from '../model/types'
import { OnlineLobby } from './OnlineLobby'
import { OnlineRoom } from './OnlineRoom'

interface Props {
  me: User
  accounts: User[]
  config: MemoryConfig
  onBack: () => void
  onExit: () => void
}

/** Online-Memory: erst Spiel öffnen oder beitreten, dann gemeinsam spielen. */
export function OnlineMemory({ me, accounts, config, onBack, onExit }: Props) {
  const [code, setCode] = useState<string | null>(null)
  return code
    ? <OnlineRoom code={code} me={me} accounts={accounts} onLeave={() => setCode(null)} onExit={onExit} />
    : <OnlineLobby me={me} accounts={accounts} config={config} onEnter={setCode} onBack={onBack} />
}
