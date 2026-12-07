import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { roomsApi } from '../../../core/api/rooms'
import { DuelContext } from '../../../core/duel/context'
import type { Duel } from '../../../core/duel/context'
import type { User } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { StickerGift } from '../../../stickers/give'
import type { RoundControls } from '../LevelGame'
import type { LevelConfig } from '../LevelSetup'
import { finishLevelRound } from '../levelRoundEnd'
import type { LevelChange } from '../progression'
import { useOnlineRoom } from '../online/useOnlineRoom'
import type { TurnView } from '../online/useOnlineRoom'
import { WaitingRoom } from '../online/WaitingRoom'
import { DuelResult } from './DuelResult'

/** Sicht vom Server (api/src/Games/DuelEngine.php). */
interface DuelView extends TurnView {
  goal: number
  /** Neue Partie = neue Zahl */
  seed: number
  solved: number[]
  mistakes: number[]
}

interface Props<L extends string> {
  gameId: string
  title: string
  code: string
  me: User
  accounts: User[]
  levels: readonly { id: L; label: string; icon: string }[]
  /** Eigene Stufe – jeder spielt auf seiner */
  level: L
  renderRound: (config: LevelConfig<L>, controls: RoundControls) => ReactNode
  /** Stufe nach der Runde gewachsen (oder leichter geworden) */
  onLevel: (level: L) => void
  onLeave: () => void
  onExit: () => void
}

/** Lern-Duell online: gleiche Anzahl Aufgaben, jeder auf seiner Stufe – wer ist zuerst am Ziel? */
export function DuelRoom<L extends string>({ gameId, title, code, me, accounts, levels, level, renderRound, onLevel, onLeave, onExit }: Props<L>) {
  const r = useOnlineRoom<DuelView>(code, me, accounts, 1600)
  const { room, players, apply } = r
  const g = room?.game ?? null
  const seed = g?.seed ?? 0
  // Die Stufe gilt für die ganze Partie – eine neue Stufe erst ab der nächsten.
  const [start, setStart] = useState({ seed, level })
  if (start.seed !== seed) setStart({ seed, level })
  const [outcome, setOutcome] = useState<{ seed: number; changes: LevelChange[]; gifts: StickerGift[] | null } | null>(null)

  const report = useCallback((correct: boolean) => {
    roomsApi.act<DuelView>(code, { type: 'answer', correct }).then(apply).catch(() => undefined)
  }, [code, apply])

  const duel = useMemo<Duel | null>(() => g && {
    goal: g.goal, meId: me.id, over: g.finished, report,
    racers: players.map((user, i) => ({ user, solved: g.solved[i] ?? 0 })),
  }, [g, players, me.id, report])

  if (!room) return <PageLayout center>{r.error ? <p role="alert">{r.error}</p> : <Spinner label="Verbinde …" />}</PageLayout>
  if (room.status === 'closed') {
    return <PageLayout center><h1>Das Spiel wurde beendet 🚪</h1><Button onClick={onLeave}>Zurück</Button></PageLayout>
  }
  if (room.status === 'waiting' || !g || !duel) {
    return (
      <WaitingRoom heading={`${title} · Duell – jeder auf seiner Stufe`} players={players} maxSeats={4}
        isHost={r.isHost} hostName={r.hostName} busy={r.busy} error={r.actionError ?? r.error} onStart={r.start}
        onBack={onLeave} onLeave={() => r.leave(onLeave)} />
    )
  }

  const mine = outcome?.seed === seed ? outcome : null
  const controls: RoundControls = {
    onAgain: () => undefined,
    onSetup: () => r.leave(onLeave),
    onExit: () => r.leave(onExit),
    onFinish: () => undefined, // das Ergebnis speichert der Server
    onRoundEnd: (stats) => {
      const out = finishLevelRound(gameId, levels.map((l) => l.id), [{ userId: me.id, level: start.level }], stats, g.goal)
      setOutcome({ seed, changes: out.changes, gifts: null })
      void out.gifts.then((list) => setOutcome((o) => (o?.seed === seed ? { ...o, gifts: list } : o)))
      onLevel(out.levels[me.id] ?? start.level)
      return out.changes
    },
    gifts: mine?.gifts ?? null,
  }
  const self = players.find((p) => p.id === me.id) ?? me

  return (
    <DuelContext.Provider value={duel}>
      <div key={seed} style={{ display: 'contents' }}>
        {renderRound({ players: [{ user: self, level: start.level }], goal: g.goal }, controls)}
      </div>
      {room.status === 'finished' && r.showResult && (
        <DuelResult me={me} players={players} solved={g.solved} goal={g.goal} winnerId={g.winnerId}
          changes={mine?.changes ?? []} gifts={mine?.gifts ?? null} levels={levels}>
          {r.isHost ? (
            <Button size="lg" color="var(--color-success)" disabled={r.busy} onClick={r.start}>Nochmal 🔁</Button>
          ) : <p>Wenn {r.hostName} nochmal startet, geht es hier weiter.</p>}
          <Button variant="soft" onClick={() => r.leave(onLeave)}>Spiel verlassen</Button>
          <Button variant="soft" onClick={() => r.leave(onExit)}>🏠 Andere Spiele</Button>
        </DuelResult>
      )}
    </DuelContext.Provider>
  )
}
