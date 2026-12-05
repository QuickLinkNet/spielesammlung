import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { PlayerResult, StatsMap, User } from '../types'
import { ApiError, setUnauthorizedHandler, tokenStore } from '../api/client'
import { authApi, settingsApi, statsApi, systemApi } from '../api/endpoints'
import { AuthContext } from './context'
import type { AuthState, Phase } from './context'

/** Hält Konten, angemeldetes Konto, Sterne und Einstellungen – alles vom Server. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('loading')
  const [accounts, setAccounts] = useState<User[]>([])
  const [me, setMe] = useState<User | null>(null)
  const [stats, setStats] = useState<StatsMap>({})
  const [disabledGames, setDisabledGames] = useState<string[]>([])

  const signOutLocally = useCallback(() => {
    tokenStore.set(null)
    setMe(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(signOutLocally)
    return () => setUnauthorizedHandler(null)
  }, [signOutLocally])

  const reloadStats = useCallback(async () => setStats(await statsApi.all()), [])

  const reload = useCallback(async () => {
    try {
      if (!(await systemApi.status()).ready) {
        setPhase('setup')
        return
      }
      const [list, allStats] = await Promise.all([authApi.accounts(), statsApi.all()])
      setAccounts(list)
      setStats(allStats)
      if (tokenStore.get()) {
        try {
          const [user, disabled] = await Promise.all([authApi.me(), settingsApi.get()])
          setMe(user)
          setDisabledGames(disabled)
        } catch (e) {
          if (e instanceof ApiError && e.status === 401) signOutLocally()
          else throw e
        }
      }
      setPhase('ready')
    } catch {
      setPhase('offline')
    }
  }, [signOutLocally])

  useEffect(() => {
    // Erstes Laden; die setState-Aufrufe passieren asynchron nach den Requests.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload()
  }, [reload])

  const login = useCallback(async (userId: number, pin: string) => {
    const res = await authApi.login(userId, pin)
    tokenStore.set(res.token)
    setDisabledGames(await settingsApi.get())
    setMe(res.user)
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => undefined)
    signOutLocally()
  }, [signOutLocally])

  const recordResult = useCallback(async (gameId: string, results: PlayerResult[], effort?: number) => {
    await statsApi.record(gameId, results, effort)
    await reloadStats()
  }, [reloadStats])

  const saveDisabledGames = useCallback(async (ids: string[]) => {
    setDisabledGames(await settingsApi.save(ids))
  }, [])

  const value = useMemo<AuthState>(
    () => ({ phase, accounts, me, stats, disabledGames, login, logout, reload, reloadStats, recordResult, saveDisabledGames }),
    [phase, accounts, me, stats, disabledGames, login, logout, reload, reloadStats, recordResult, saveDisabledGames],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
