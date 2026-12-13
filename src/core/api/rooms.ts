import { request } from './client'

export type RoomStatus = 'waiting' | 'playing' | 'finished' | 'closed'

/** Online-Raum; TGame ist die spielspezifische Sicht, die der Server liefert. */
export interface Room<TGame = unknown> {
  code: string
  gameId: string
  status: RoomStatus
  hostId: number
  version: number
  deckLabel: string
  /** Kurzbeschreibung für die Lobby (alle Spiele) */
  label: string
  pairs: number
  playerIds: number[]
  game: TGame | null
}

type One<T> = { room: Room<T> }

/** Raum in der Verwaltung (Eltern): alles, was nicht geschlossen ist. */
export interface AdminRoom {
  code: string
  gameId: string
  status: RoomStatus
  hostId: number
  playerIds: number[]
  /** Unix-Sekunden der letzten Aktivität */
  updatedAt: number
}

export const roomsApi = {
  /** Lobby eines Spiels: der Server räumt vorher hängende Räume auf */
  list: <T>(gameId: string) => request<{ rooms: Room<T>[] }>('GET', `rooms?game=${encodeURIComponent(gameId)}`).then((r) => r.rooms),
  create: <T>(gameId: string, options: Record<string, unknown>) =>
    request<One<T>>('POST', 'rooms', { gameId, ...options }).then((r) => r.room),
  get: <T>(code: string) => request<One<T>>('GET', `rooms/${code}`).then((r) => r.room),
  join: <T>(code: string) => request<One<T>>('POST', `rooms/${code}/join`).then((r) => r.room),
  start: <T>(code: string) => request<One<T>>('POST', `rooms/${code}/start`).then((r) => r.room),
  act: <T>(code: string, action: Record<string, unknown>) =>
    request<One<T>>('POST', `rooms/${code}/act`, action).then((r) => r.room),
  leave: (code: string) => request('POST', `rooms/${code}/leave`),
  adminList: () => request<{ rooms: AdminRoom[] }>('GET', 'admin/rooms').then((r) => r.rooms),
  adminClose: (code: string) => request('POST', `admin/rooms/${code}/close`),
}
