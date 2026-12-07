import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { errorMessage } from '../../core/api/client'
import { levelsApi } from '../../core/api/endpoints'
import type { LevelMap } from '../../core/api/endpoints'
import { roomsApi } from '../../core/api/rooms'
import { useFeedback } from '../../core/feedback/context'
import type { StickerGift } from '../../stickers/give'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { DuelRoom } from './duel/DuelRoom'
import { GameLobby } from './GameLobby'
import { useLastConfig } from './lastConfig'
import { finishLevelRound } from './levelRoundEnd'
import { LevelSetup } from './LevelSetup'
import type { LevelConfig, LevelSetupOptions } from './LevelSetup'
import type { LevelChange, RoundStat } from './progression'
import type { GameProps } from './types'

export interface RoundControls {
  onAgain: () => void
  onSetup: () => void
  onExit: () => void
  onFinish: GameProps['onFinish']
  /** Rundenende: Stufen anpassen + speichern; liefert die Änderungen zum Anzeigen */
  onRoundEnd: (stats: RoundStat[]) => LevelChange[]
  /** Sticker dieser Runde (null = kommen noch) */
  gifts: StickerGift[] | null
}

interface Props<L extends string> extends GameProps {
  /** Muss zur ID in games/registry.ts passen (unter ihr werden die Stufen gespeichert) */
  gameId: string
  title: string
  setup: LevelSetupOptions<L>
  /** Eine Runde; bekommt bei "Nochmal" einen neuen key = frische Aufgaben */
  renderRound: (config: LevelConfig<L>, controls: RoundControls) => ReactNode
  /** Online-Duell anbieten: jeder am eigenen Gerät auf seiner Stufe (Mehrspieler gibt es nur so) */
  online?: boolean
}

/**
 * Gerüst für Stufen-Spiele: allein üben (Einstellungen → Runde → Nochmal) oder online im Duell.
 * Die Stufe jedes Kindes wächst mit.
 */
export function LevelGame<L extends string>({ gameId, title, setup, renderRound, online = false, me, accounts, onFinish, onExit }: Props<L>) {
  const { toast } = useFeedback()
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [config, setConfig] = useState<LevelConfig<L> | null>(null)
  const [saved, setLastConfig] = useLastConfig<LevelConfig<L>>(gameId, me, accounts)
  // Früher gab es "abwechselnd am selben Gerät" – davon bleibt nur die eigene Einstellung.
  const lastConfig = saved && saved.players[0]?.user.id === me.id ? { ...saved, players: saved.players.slice(0, 1) } : null
  const [inSetup, setInSetup] = useState(false)
  const [stored, setStored] = useState<Record<number, L>>({})
  const [round, setRound] = useState(0)
  // Neue Stufen gelten ab der nächsten Runde – die laufende zeigt noch ihr Ergebnis.
  const [pending, setPending] = useState<LevelConfig<L> | null>(null)
  const [gifts, setGifts] = useState<{ round: number; list: StickerGift[] } | null>(null)
  const order = setup.levels.map((l) => l.id)

  useEffect(() => {
    const valid = new Set<string>(setup.levels.map((l) => l.id))
    levelsApi.all().then((all: LevelMap) => {
      const mine: Record<number, L> = {}
      for (const [userId, games] of Object.entries(all)) {
        const level = games[gameId]
        if (level && valid.has(level)) mine[Number(userId)] = level as L
      }
      setStored(mine)
    }).catch(() => undefined) // ohne Netz: Vorschlag nach Alter
  }, [gameId, setup.levels])

  const onRoundEnd = (stats: RoundStat[]): LevelChange[] => {
    if (!config) return []
    const result = finishLevelRound(gameId, order, config.players.map((p) => ({ userId: p.user.id, level: p.level })), stats, config.goal)
    const next = { ...config, players: config.players.map((p) => ({ ...p, level: result.levels[p.user.id] ?? p.level })) }
    setPending(next)
    setStored((s) => ({ ...s, ...result.levels }))
    setLastConfig(next)
    // Gehört zur Runde von jetzt – kommt die Antwort erst nach "Nochmal", wird sie nicht mehr gezeigt.
    void result.gifts.then((list) => setGifts({ round, list }))
    return result.changes
  }

  const begin = (c: LevelConfig<L>) => { setLastConfig(c); setConfig(c); setRound((r) => r + 1) }
  const labelOf = (id: L) => setup.levels.find((l) => l.id === id)?.label ?? id
  // "Wie letztes Mal" mit den inzwischen gewachsenen Stufen.
  const quick = lastConfig && { ...lastConfig, players: lastConfig.players.map((p) => ({ ...p, level: stored[p.user.id] ?? p.level })) }

  const openRoom = async () => {
    try { setRoomCode((await roomsApi.create(gameId, { goal: lastConfig?.goal ?? setup.defaultGoal ?? 10 })).code) } catch (e) { toast(errorMessage(e), 'error') }
  }
  if (roomCode && online) {
    return (
      <DuelRoom gameId={gameId} title={title} code={roomCode} me={me} accounts={accounts} levels={setup.levels}
        level={stored[me.id] ?? setup.levelForAge(me.age)} renderRound={renderRound}
        onLevel={(level) => setStored((s) => ({ ...s, [me.id]: level }))} onLeave={() => setRoomCode(null)} onExit={onExit} />
    )
  }

  // Ohne "Wie letztes Mal" und ohne Duell hätte die Lobby nur einen Knopf – dann direkt zu den Einstellungen.
  if (!config && !inSetup && (lastConfig || online)) {
    return (
      <GameLobby gameId={gameId} me={me} accounts={accounts} onExit={onExit} onNew={() => setInSetup(true)}
        newLabel={online ? 'Allein üben' : undefined} newHint={online ? 'Deine Stufe, dein Tempo' : undefined}
        quick={quick ? {
          label: `${labelOf(quick.players[0].level)} · ${quick.goal} Aufgaben`,
          onStart: () => begin(quick),
        } : null}
        online={online ? {
          maxSeats: 4, roomLabel: (room) => `Duell · ${room.label}`, onJoined: setRoomCode, onNewOnline: () => void openRoom(),
          label: 'Online-Duell eröffnen', hint: 'jeder am eigenen Tablet, auf seiner Stufe',
        } : undefined} />
    )
  }

  if (!config) {
    return (
      <PageLayout header={<TopBar title={title} back={lastConfig || online ? () => setInSetup(false) : onExit} />}>
        <LevelSetup {...setup} me={me} initial={lastConfig} stored={stored} onStart={begin} />
      </PageLayout>
    )
  }

  const controls: RoundControls = {
    onAgain: () => { if (pending) setConfig(pending); setPending(null); setRound((r) => r + 1) },
    onSetup: () => { setPending(null); setConfig(null); setInSetup(true) },
    onExit,
    onFinish,
    onRoundEnd,
    gifts: gifts?.round === round ? gifts.list : null,
  }
  return <div key={round} style={{ display: 'contents' }}>{renderRound(config, controls)}</div>
}
