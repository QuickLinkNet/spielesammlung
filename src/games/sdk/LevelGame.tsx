import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { levelsApi } from '../../core/api/endpoints'
import type { LevelMap } from '../../core/api/endpoints'
import { giveStickers } from '../../stickers/give'
import type { StickerGift } from '../../stickers/give'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { GameLobby } from './GameLobby'
import { useLastConfig } from './lastConfig'
import { LevelSetup } from './LevelSetup'
import type { LevelConfig, LevelSetupOptions } from './LevelSetup'
import { progress } from './progression'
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
}

/** Gerüst für Stufen-Spiele: Einstellungen → Runde → Nochmal. Die Stufe jedes Kindes wächst mit. */
export function LevelGame<L extends string>({ gameId, title, setup, renderRound, me, accounts, onFinish, onExit }: Props<L>) {
  const [config, setConfig] = useState<LevelConfig<L> | null>(null)
  const [lastConfig, setLastConfig] = useLastConfig<LevelConfig<L>>(gameId, me, accounts)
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

  const onRoundEnd = useCallback((stats: RoundStat[]) => {
    if (!config) return []
    const result = progress(order, config.players.map((p) => ({ userId: p.user.id, level: p.level })), stats, config.goal)
    const next = { ...config, players: config.players.map((p) => ({ ...p, level: result.levels[p.user.id] ?? p.level })) }
    setPending(next)
    setStored((s) => ({ ...s, ...result.levels }))
    setLastConfig(next)
    levelsApi.save(gameId, result.levels).catch(() => undefined)
    const awards = stats.map((st) => ({
      userId: st.userId,
      perfect: st.mistakes === 0 && st.solved >= config.goal,
      levelUp: result.changes.some((c) => c.userId === st.userId && c.direction === 'up'),
    }))
    // Gehört zur Runde von jetzt – kommt die Antwort erst nach "Nochmal", wird sie nicht mehr gezeigt.
    giveStickers(gameId, awards).then((list) => setGifts({ round, list })).catch(() => setGifts({ round, list: [] }))
    return result.changes
  }, [config, order, gameId, round, setLastConfig])

  const begin = (c: LevelConfig<L>) => { setLastConfig(c); setConfig(c); setRound((r) => r + 1) }
  const labelOf = (id: L) => setup.levels.find((l) => l.id === id)?.label ?? id
  // "Wie letztes Mal" mit den inzwischen gewachsenen Stufen.
  const quick = lastConfig && { ...lastConfig, players: lastConfig.players.map((p) => ({ ...p, level: stored[p.user.id] ?? p.level })) }

  // Ohne "Wie letztes Mal" hätte die Lobby nur einen Knopf – dann direkt zu den Einstellungen.
  if (!config && !inSetup && lastConfig) {
    return (
      <GameLobby gameId={gameId} me={me} accounts={accounts} onExit={onExit} onNew={() => setInSetup(true)}
        quick={quick ? {
          label: `${quick.players.map((p) => `${p.user.name}: ${labelOf(p.level)}`).join(' · ')} · ${quick.goal} Aufgaben`,
          onStart: () => begin(quick),
        } : null} />
    )
  }

  if (!config) {
    return (
      <PageLayout header={<TopBar title={title} back={lastConfig ? () => setInSetup(false) : onExit} />}>
        <LevelSetup {...setup} me={me} accounts={accounts} initial={lastConfig} stored={stored} onStart={begin} />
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
