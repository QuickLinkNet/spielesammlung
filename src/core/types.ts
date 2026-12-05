import type { ComponentType, LazyExoticComponent } from 'react'

export type Role = 'admin' | 'kind'

export interface User {
  id: number
  name: string
  role: Role
  avatar: string // Emoji
  color: string // Hex-Farbe
  age: number | null
}

export type GameCategory = 'gedaechtnis' | 'rechnen' | 'buchstaben' | 'logik'

export interface PlayerResult {
  userId: number
  score: number
  won: boolean
}

export interface GameProps {
  /** Angemeldetes Konto an diesem Gerät */
  me: User
  /** Alle Konten – für Mitspieler am selben Gerät oder online */
  accounts: User[]
  /** Ergebnis eines Spiels am selben Gerät speichern (Online-Spiele speichert der Server selbst) */
  onFinish: (results: PlayerResult[], effort?: number) => void
  onExit: () => void
}

export interface GameDefinition {
  id: string
  title: string
  emoji: string
  color: string
  description: string
  category: GameCategory
  minAge: number
  maxPlayers: number
  online: boolean
  status: 'ready' | 'soon'
  component?: LazyExoticComponent<ComponentType<GameProps>>
}

export interface PlayerStats {
  played: number
  won: number
  bestEffort: number | null
}

/** stats[userId][gameId] */
export type StatsMap = Record<string, Record<string, PlayerStats>>
