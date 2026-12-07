import { useState } from 'react'
import { errorMessage } from '../../core/api/client'
import { roomsApi } from '../../core/api/rooms'
import { useFeedback } from '../../core/feedback/context'
import type { GameProps } from '../sdk/types'
import { GameLobby } from '../sdk/GameLobby'
import { useLastConfig } from '../sdk/lastConfig'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { MAX_PLAYERS, MemorySetup } from './components/MemorySetup'
import type { MemoryConfig } from './model/types'
import { LocalMemory } from './modes/LocalMemory'
import { OnlineRoom } from './online/OnlineRoom'

type View =
  | { kind: 'lobby' }
  | { kind: 'setup'; mode: MemoryConfig['mode'] }
  | { kind: 'local'; config: MemoryConfig }
  | { kind: 'room'; code: string }

const describe = (c: MemoryConfig) => [`${c.deck.icon} ${c.deck.label}`, `${c.level.pairs * 2} Karten`, c.mode === 'online' ? 'online' : 'allein'].join(' · ')

/** Lobby (offene Spiele, Allein spielen, Wie letztes Mal) → Einstellungen → allein am Tablet oder online. */
export default function MemoryGame({ me, accounts, onFinish, onExit }: GameProps) {
  const { toast } = useFeedback()
  const [view, setView] = useState<View>({ kind: 'lobby' })
  const [saved, setLast] = useLastConfig<MemoryConfig>('memory', me, accounts)
  // Früher gab es Memory zu mehreren am selben Tablet – davon bleibt nur die eigene Einstellung.
  const last = saved && { ...saved, players: [me] }
  const [round, setRound] = useState(0)
  const [busy, setBusy] = useState(false)
  const lobby = () => setView({ kind: 'lobby' })

  const start = async (c: MemoryConfig) => {
    setLast(c)
    if (c.mode === 'hier') {
      setRound((r) => r + 1)
      return setView({ kind: 'local', config: c })
    }
    setBusy(true)
    try {
      const room = await roomsApi.create('memory', { faces: c.deck.faces, pairs: c.level.pairs, deckLabel: c.deck.label })
      setView({ kind: 'room', code: room.code })
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (view.kind === 'lobby') {
    return (
      <GameLobby gameId="memory" me={me} accounts={accounts} onExit={onExit}
        quick={last ? { label: describe(last), onStart: () => void start(last) } : null}
        onNew={() => setView({ kind: 'setup', mode: 'hier' })} newLabel="Allein spielen" newHint="Karten und Schwierigkeit wählen"
        online={{
          maxSeats: MAX_PLAYERS,
          roomLabel: (r) => `${r.deckLabel} · ${r.pairs * 2} Karten`,
          onJoined: (code) => setView({ kind: 'room', code }),
          onNewOnline: () => setView({ kind: 'setup', mode: 'online' }),
        }} />
    )
  }

  if (view.kind === 'setup') {
    return (
      <PageLayout header={<TopBar title={view.mode === 'online' ? '📱📱 Online-Memory' : '🃏 Memory'} back={lobby} />}>
        <MemorySetup me={me} mode={view.mode} busy={busy}
          initial={last?.mode === view.mode ? last : null} onStart={(c) => void start(c)} />
      </PageLayout>
    )
  }

  if (view.kind === 'room') {
    return <OnlineRoom code={view.code} me={me} accounts={accounts} onLeave={lobby} onExit={onExit} />
  }

  // Neuer key = frisch gemischtes Brett.
  return (
    <LocalMemory key={round} config={view.config} onFinish={onFinish}
      onAgain={() => setRound((r) => r + 1)} onSetup={() => setView({ kind: 'setup', mode: 'hier' })} onExit={onExit} />
  )
}
