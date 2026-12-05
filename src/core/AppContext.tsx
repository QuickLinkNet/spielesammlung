import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { GameResult, Player, StatsMap } from './types'
import { loadJson, saveJson } from './storage'
import { DEFAULT_PLAYERS } from './defaults'
import { applyResult } from './stats'

interface AppState {
  players: Player[]
  activePlayer: Player | null
  disabledGames: string[]
  stats: StatsMap
  selectPlayer: (id: string | null) => void
  savePlayer: (player: Player) => void
  removePlayer: (id: string) => void
  toggleGame: (gameId: string) => void
  recordResult: (gameId: string, playerIds: string[], result: GameResult) => void
  resetStats: () => void
}

const AppContext = createContext<AppState | null>(null)

function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => loadJson(key, fallback))
  useEffect(() => saveJson(key, value), [key, value])
  return [value, setValue] as const
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = usePersisted<Player[]>('players', DEFAULT_PLAYERS)
  // Aktiver Spieler bleibt pro Gerät gespeichert: Theas Tablet merkt sich Thea.
  const [activeId, setActiveId] = usePersisted<string | null>('activePlayer', null)
  const [disabledGames, setDisabledGames] = usePersisted<string[]>('disabledGames', [])
  const [stats, setStats] = usePersisted<StatsMap>('stats', {})

  const selectPlayer = useCallback((id: string | null) => setActiveId(id), [setActiveId])

  const savePlayer = useCallback(
    (player: Player) =>
      setPlayers((list) =>
        list.some((p) => p.id === player.id)
          ? list.map((p) => (p.id === player.id ? player : p))
          : [...list, player],
      ),
    [setPlayers],
  )

  const removePlayer = useCallback(
    (id: string) => {
      setPlayers((list) => list.filter((p) => p.id !== id))
      setActiveId((cur) => (cur === id ? null : cur))
    },
    [setPlayers, setActiveId],
  )

  const toggleGame = useCallback(
    (gameId: string) =>
      setDisabledGames((list) =>
        list.includes(gameId) ? list.filter((g) => g !== gameId) : [...list, gameId],
      ),
    [setDisabledGames],
  )

  const recordResult = useCallback(
    (gameId: string, playerIds: string[], result: GameResult) =>
      setStats((s) => applyResult(s, gameId, playerIds, result)),
    [setStats],
  )

  const resetStats = useCallback(() => setStats({}), [setStats])

  const value = useMemo<AppState>(
    () => ({
      players,
      activePlayer: players.find((p) => p.id === activeId) ?? null,
      disabledGames,
      stats,
      selectPlayer,
      savePlayer,
      removePlayer,
      toggleGame,
      recordResult,
      resetStats,
    }),
    [players, activeId, disabledGames, stats, selectPlayer, savePlayer, removePlayer, toggleGame, recordResult, resetStats],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp muss innerhalb von AppProvider verwendet werden')
  return ctx
}
