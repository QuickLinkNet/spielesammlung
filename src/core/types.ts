export type Role = 'admin' | 'kind'

export interface User {
  id: number
  name: string
  role: Role
  avatar: string // Emoji
  color: string // Hex-Farbe
  age: number | null
}

/** Verwaltungs-Sicht eines Kontos */
export interface AdminAccount extends User {
  locked: boolean
}

export interface AccountInput {
  name: string
  role: Role
  avatar: string
  color: string
  age: number | null
}

export interface PlayerStats {
  played: number
  won: number
  bestEffort: number | null
}

/** stats[userId][gameId] */
export type StatsMap = Record<string, Record<string, PlayerStats>>

export interface PlayerResult {
  userId: number
  score: number
  won: boolean
}
