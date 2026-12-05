import { createContext, useContext } from 'react'
import type { PlayerResult, StatsMap, User } from '../types'

export type Phase = 'loading' | 'setup' | 'offline' | 'ready'

export interface AuthState {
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
  saveDisabledGames: (ids: string[]) => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth muss innerhalb von AuthProvider verwendet werden')
  return ctx
}

export function totalStars(stats: StatsMap, userId: number): number {
  return Object.values(stats[String(userId)] ?? {}).reduce((sum, s) => sum + s.won, 0)
}
