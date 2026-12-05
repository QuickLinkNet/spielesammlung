import { useEffect, useRef, useState } from 'react'
import { api, ApiError } from '../../../core/api'
import type { MemoryCard } from '../useMemoryGame'

export interface Room {
  code: string
  status: 'waiting' | 'playing' | 'finished' | 'closed'
  hostId: number
  version: number
  deckLabel: string
  pairs: number
  playerIds: number[]
  game: {
    cards: MemoryCard[]
    open: number[]
    turnUserId: number
    moves: number
    scores: Record<string, number>
    finished: boolean
  } | null
}

type RoomRes = { room: Room }

export const roomApi = {
  list: () => api<{ rooms: Room[] }>('GET', 'rooms').then((r) => r.rooms),
  create: (faces: string[], pairs: number, deckLabel: string) =>
    api<RoomRes>('POST', 'rooms', { faces, pairs, deckLabel }).then((r) => r.room),
  get: (code: string) => api<RoomRes>('GET', `rooms/${code}`).then((r) => r.room),
  join: (code: string) => api<RoomRes>('POST', `rooms/${code}/join`).then((r) => r.room),
  start: (code: string) => api<RoomRes>('POST', `rooms/${code}/start`).then((r) => r.room),
  flip: (code: string, index: number) => api<RoomRes>('POST', `rooms/${code}/flip`, { index }).then((r) => r.room),
  leave: (code: string) => api('POST', `rooms/${code}/leave`),
}

/** Fragt den Raum regelmäßig ab. Eigene Aktionen können den Stand sofort setzen (setRoom). */
export function useRoomPolling(code: string, intervalMs = 700) {
  const [room, setRoom] = useState<Room | null>(null)
  const [error, setError] = useState<string | null>(null)
  const latest = useRef(0)

  useEffect(() => {
    let alive = true
    let timer: number
    const tick = async () => {
      try {
        const r = await roomApi.get(code)
        // Ältere Antworten ignorieren, falls ein eigener Zug schon neuer ist.
        if (alive && r.version >= latest.current) {
          latest.current = r.version
          setRoom(r)
          setError(null)
        }
      } catch (e) {
        if (alive) setError(e instanceof ApiError ? e.message : 'Verbindung weg …')
      }
      if (alive) timer = window.setTimeout(tick, document.hidden ? 3000 : intervalMs)
    }
    void tick()
    return () => { alive = false; window.clearTimeout(timer) }
  }, [code, intervalMs])

  const apply = (r: Room) => {
    if (r.version >= latest.current) {
      latest.current = r.version
      setRoom(r)
    }
  }
  return { room, error, apply }
}
