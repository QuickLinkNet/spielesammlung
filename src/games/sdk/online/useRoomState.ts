import { useCallback, useRef, useState } from 'react'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import type { Room } from '../../../core/api/rooms'
import { usePolling } from '../../../core/hooks/usePolling'

/** Takt je Phase: im Spiel flott, im Warteraum/Ergebnis gemütlich (schont Tablet, Akku und Server). */
const POLL_MS = { playing: 700, waiting: 1500, finished: 2000 } as const

/**
 * Hält einen Online-Raum aktuell (für jedes Spiel). Antworten mit älterer oder gleicher Version
 * werden verworfen: kein Neuzeichnen ohne Änderung, kein Überschreiben eines eigenen Zugs.
 */
export function useRoomState<TGame>(code: string) {
  const [room, setRoom] = useState<Room<TGame> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const version = useRef(-1)

  const apply = useCallback((r: Room<TGame>) => {
    if (r.version > version.current) {
      version.current = r.version
      setRoom(r)
    }
  }, [])

  const poll = useCallback(async () => {
    try {
      apply(await roomsApi.get<TGame>(code))
      setError(null)
    } catch (e) {
      setError(errorMessage(e, 'Verbindung weg …'))
    }
  }, [code, apply])

  const status = room?.status ?? 'waiting'
  usePolling(poll, status === 'closed' ? 0 : POLL_MS[status], status !== 'closed')

  return { room, error, apply }
}
