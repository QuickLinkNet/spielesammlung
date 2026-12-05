import { useCallback, useRef, useState } from 'react'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import type { Room } from '../../../core/api/rooms'
import { usePolling } from '../../../core/hooks/usePolling'
import type { MemoryCard } from '../model/types'

/** Sicht, die der Server für Memory liefert. */
export interface MemoryServerView {
  cards: MemoryCard[]
  open: number[]
  turnUserId: number
  moves: number
  scores: Record<string, number>
  finished: boolean
}

export type MemoryRoom = Room<MemoryServerView>

const POLL_MS = 700

/**
 * Hält einen Raum aktuell. Antworten mit älterer Version werden verworfen,
 * damit ein eigener Zug nicht von einer langsamen Abfrage überschrieben wird.
 */
export function useRoom(code: string) {
  const [room, setRoom] = useState<MemoryRoom | null>(null)
  const [error, setError] = useState<string | null>(null)
  const version = useRef(-1)

  const apply = useCallback((r: MemoryRoom) => {
    if (r.version >= version.current) {
      version.current = r.version
      setRoom(r)
    }
  }, [])

  const poll = useCallback(async () => {
    try {
      apply(await roomsApi.get<MemoryServerView>(code))
      setError(null)
    } catch (e) {
      setError(errorMessage(e, 'Verbindung weg …'))
    }
  }, [code, apply])

  const stopped = room?.status === 'closed'
  usePolling(poll, POLL_MS, !stopped)

  return { room, error, apply }
}

export function numericScores(scores: Record<string, number>): Record<number, number> {
  return Object.fromEntries(Object.entries(scores).map(([k, v]) => [Number(k), v]))
}
