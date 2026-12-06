import { useCallback, useState } from 'react'
import type { User } from '../../core/types'

/**
 * Letzte Einstellungen je Spiel und Konto merken (localStorage) – für "Wie letztes Mal" in der Lobby.
 * Konten werden beim Laden frisch aus `accounts` geholt; fehlt eines, ist die Vorlage ungültig.
 */
const key = (gameId: string, meId: number) => `spielewelt.last.${gameId}.${meId}`

const isUser = (v: unknown): v is User =>
  typeof v === 'object' && v !== null && 'id' in v && 'avatar' in v && 'role' in v

function rehydrate(value: unknown, accounts: User[]): unknown {
  if (Array.isArray(value)) return value.map((v) => rehydrate(v, accounts))
  if (isUser(value)) {
    if (value.id < 0) return value // Computer-Eule
    const fresh = accounts.find((a) => a.id === value.id)
    if (!fresh) throw new Error('Konto fehlt')
    return fresh
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rehydrate(v, accounts)]))
  }
  return value
}

export function loadLast<T>(gameId: string, meId: number, accounts: User[]): T | null {
  try {
    const raw = localStorage.getItem(key(gameId, meId))
    return raw ? (rehydrate(JSON.parse(raw), accounts) as T) : null
  } catch {
    return null
  }
}

export function saveLast<T>(gameId: string, meId: number, value: T): void {
  try {
    localStorage.setItem(key(gameId, meId), JSON.stringify(value))
  } catch {
    // privater Modus: dann eben ohne "Wie letztes Mal"
  }
}

/** State, der sich selbst speichert. */
export function useLastConfig<T>(gameId: string, me: User, accounts: User[]): [T | null, (v: T) => void] {
  const [value, setValue] = useState<T | null>(() => loadLast<T>(gameId, me.id, accounts))
  const set = useCallback((v: T) => { setValue(v); saveLast(gameId, me.id, v) }, [gameId, me.id])
  return [value, set]
}
