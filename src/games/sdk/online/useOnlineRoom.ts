import { useCallback, useEffect, useMemo, useState } from 'react'
import type { User } from '../../../core/types'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import type { Room } from '../../../core/api/rooms'
import { useAuth } from '../../../core/auth/context'
import { withDistinctColors } from '../board/seats'
import { useRoomState } from './useRoomState'

/** Was jedes Online-Spiel mit Spielern in fester Reihenfolge mindestens liefert. */
export interface TurnView {
  order: number[]
  /** null = keiner ist "dran" (z. B. beim Verstecken oder im Duell) */
  turnId: number | null
  /** Zählt jeden Zug – daran erkennen die Geräte Neues (Ton, Animation) */
  moves: number
  winnerId: number | null
  finished: boolean
}

/**
 * Gemeinsamer Unterbau für Online-Räume: Zustand halten, Züge schicken, Spieler mit gut
 * unterscheidbaren Farben, Siegerbild kurz nach Spielende (Animationen dürfen ausspielen).
 */
export function useOnlineRoom<V extends TurnView>(code: string, me: User, accounts: User[], resultDelayMs: number) {
  const { room, error, apply } = useRoomState<V>(code)
  const { reloadStats } = useAuth()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const finished = room?.status === 'finished'

  const run = useCallback(async (fn: () => Promise<Room<V>>) => {
    setBusy(true)
    setActionError(null)
    try { apply(await fn()) } catch (e) { setActionError(errorMessage(e)) } finally { setBusy(false) }
  }, [apply])

  useEffect(() => {
    if (!finished) return
    void reloadStats()
    const t = window.setTimeout(() => setShowResult(true), resultDelayMs)
    return () => { window.clearTimeout(t); setShowResult(false) }
  }, [finished, reloadStats, resultDelayMs])

  const order = room?.game?.order ?? room?.playerIds
  const players = useMemo(() => {
    const users = (order ?? []).map((id) => accounts.find((a) => a.id === id)).filter((u): u is User => !!u)
    return withDistinctColors(users.map((user) => ({ user, bot: null }))).map((s) => s.user)
  }, [order, accounts])

  return {
    room,
    error,
    apply,
    busy,
    actionError,
    showResult,
    players,
    isHost: room?.hostId === me.id,
    hostName: accounts.find((a) => a.id === room?.hostId)?.name ?? 'der Gastgeber',
    start: () => void run(() => roomsApi.start<V>(code)),
    act: (action: Record<string, unknown>) => void run(() => roomsApi.act<V>(code, action)),
    leave: (then: () => void) => void roomsApi.leave(code).catch(() => undefined).finally(then),
  }
}
