import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { PlayerResult, StatsMap, User } from './types'
import { api, ApiError, token } from './api'

type Phase = 'loading' | 'setup' | 'offline' | 'ready'

interface AuthState {
  phase: Phase
  accounts: User[]
  me: User | null
  stats: StatsMap
  disabledGames: string[]
  login: (userId: number, pin: string) => Promise<void>
  logout: () => Promise<void>
  reload: () => Promise<void>
  reloadStats: () => Promise<void>
  recordResult: (gameId: string, results: PlayerResult[], effort?: number) => Promise<void>
  setDisabledGames: (ids: string[]) => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('loading')
  const [accounts, setAccounts] = useState<User[]>([])
  const [me, setMe] = useState<User | null>(null)
  const [stats, setStats] = useState<StatsMap>({})
  const [disabledGames, setDisabled] = useState<string[]>([])

  const loadPrivate = useCallback(async () => {
    const [s, st] = await Promise.all([
      api<{ stats: StatsMap }>('GET', 'stats'),
      api<{ disabledGames: string[] }>('GET', 'settings'),
    ])
    setStats(s.stats)
    setDisabled(st.disabledGames)
  }, [])

  const reload = useCallback(async () => {
    try {
      const status = await api<{ ready: boolean }>('GET', 'status')
      if (!status.ready) return setPhase('setup')
      setAccounts((await api<{ accounts: User[] }>('GET', 'accounts')).accounts)
      setStats((await api<{ stats: StatsMap }>('GET', 'stats')).stats)
      if (token.get()) {
        try {
          setMe((await api<{ user: User }>('GET', 'auth/me')).user)
          await loadPrivate()
        } catch (e) {
          if (e instanceof ApiError && e.status === 401) token.set(null)
          setMe(null)
        }
      }
      setPhase('ready')
    } catch {
      setPhase('offline')
    }
  }, [loadPrivate])

  useEffect(() => {
    // Erstes Laden beim Start; setState passiert asynchron nach den Requests.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload()
  }, [reload])

  const login = useCallback(async (userId: number, pin: string) => {
    const res = await api<{ token: string; user: User }>('POST', 'auth/login', { userId, pin })
    token.set(res.token)
    setMe(res.user)
    await loadPrivate()
  }, [loadPrivate])

  const logout = useCallback(async () => {
    await api('POST', 'auth/logout').catch(() => undefined)
    token.set(null)
    setMe(null)
  }, [])

  const reloadStats = useCallback(async () => {
    setStats((await api<{ stats: StatsMap }>('GET', 'stats')).stats)
  }, [])

  const recordResult = useCallback(async (gameId: string, results: PlayerResult[], effort?: number) => {
    await api('POST', 'results', { gameId, results, effort })
    await reloadStats()
  }, [reloadStats])

  const setDisabledGames = useCallback(async (ids: string[]) => {
    setDisabled((await api<{ disabledGames: string[] }>('PUT', 'settings', { disabledGames: ids })).disabledGames)
  }, [])

  const value = useMemo<AuthState>(
    () => ({ phase, accounts, me, stats, disabledGames, login, logout, reload, reloadStats, recordResult, setDisabledGames }),
    [phase, accounts, me, stats, disabledGames, login, logout, reload, reloadStats, recordResult, setDisabledGames],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth muss innerhalb von AuthProvider verwendet werden')
  return ctx
}

export function totalStars(stats: StatsMap, userId: number): number {
  return Object.values(stats[String(userId)] ?? {}).reduce((sum, s) => sum + s.won, 0)
}
