import { useEffect, useState } from 'react'
import { errorMessage } from '../../core/api/client'
import { roomsApi } from '../../core/api/rooms'
import { useFeedback } from '../../core/feedback/context'
import { stopSpeaking } from '../../core/speech'
import type { GameProps } from '../sdk/types'
import { GameLobby } from '../sdk/GameLobby'
import { loadIsland, newIsland } from './model/memory'
import type { SavedIsland } from './model/memory'
import { residents } from './model/residents'
import { SoloIsland } from './modes/SoloIsland'
import { OnlineIsland } from './online/OnlineIsland'

type View = { kind: 'lobby' } | { kind: 'solo'; island: SavedIsland } | { kind: 'room'; code: string }

/** Wunderinsel: Lobby → eigene Insel (bleibt gespeichert) oder zusammen online bauen. */
export default function InselGame({ me, accounts, onFinish, onExit }: GameProps) {
  const { toast, confirm } = useFeedback()
  const [view, setView] = useState<View>({ kind: 'lobby' })
  const [saved, setSaved] = useState(() => loadIsland(me.id))
  useEffect(() => stopSpeaking, [])

  const lobby = () => {
    setSaved(loadIsland(me.id))
    setView({ kind: 'lobby' })
  }

  const fresh = async () => {
    if (saved && !(await confirm({ title: 'Neue Insel bauen?', message: 'Deine jetzige Insel wird dabei weggeräumt.', confirmLabel: 'Neue Insel' }))) return
    setView({ kind: 'solo', island: newIsland() })
  }

  const openOnline = async () => {
    try {
      const room = await roomsApi.create('insel', {})
      setView({ kind: 'room', code: room.code })
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  if (view.kind === 'solo') return <SoloIsland me={me} island={view.island} onFinish={onFinish} onBack={lobby} />
  if (view.kind === 'room') return <OnlineIsland code={view.code} me={me} accounts={accounts} onLeave={lobby} onExit={onExit} />

  return (
    <GameLobby gameId="insel" me={me} accounts={accounts} onExit={onExit}
      quick={saved ? { label: `Meine Insel weiterbauen · 🐾 ${residents(saved.tiles).length} Tiere`, onStart: () => setView({ kind: 'solo', island: saved }) } : null}
      newLabel={saved ? 'Neue Insel' : 'Insel bauen'} newHint="Allein an deinem Gerät"
      onNew={() => void fresh()}
      online={{
        maxSeats: 4,
        roomLabel: () => 'Zusammen eine Insel bauen',
        onJoined: (code) => setView({ kind: 'room', code }),
        onNewOnline: () => void openOnline(),
      }} />
  )
}
