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

/** Takt je Phase: im Spiel flott, im Warteraum/Ergebnis gemütlich (schont Tablet, Akku und Server). */
const POLL_MS = { playing: 700, waiting: 1500, finished: 2000 } as const

/**
 * Hält einen Raum aktuell. Antworten mit älterer Version werden verworfen,
 * damit ein eigener Zug nicht von einer langsamen Abfrage überschrieben wird.
 */
export function useRoom(code: string) {
  const [room, setRoom] = useState<MemoryRoom | null>(null)
  const [error, setError] = useState<string | null>(null)
  const version = useRef(-1)

  const apply = useCallback((r: MemoryRoom) => {
    // Gleiche Version = nichts passiert → kein neues Zeichnen (sonst alle 0,7 s das ganze Brett).
    if (r.version > version.current) {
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

  const status = room?.status ?? 'waiting'
  usePolling(poll, status === 'closed' ? 0 : POLL_MS[status], status !== 'closed')

  return { room, error, apply }
}

export function numericScores(scores: Record<string, number>): Record<number, number> {
  return Object.fromEntries(Object.entries(scores).map(([k, v]) => [Number(k), v]))
}
