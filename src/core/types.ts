import type { ComponentType, LazyExoticComponent } from 'react'

export interface Player {
  id: string
  name: string
  age: number
  avatar: string // Emoji
  color: string // Hex-Farbe
}

export type GameCategory = 'gedaechtnis' | 'rechnen' | 'buchstaben' | 'logik'

export interface GameResult {
  /** Punkte je Spieler-ID */
  scores: Record<string, number>
  /** Gewinner (bei Gleichstand mehrere, solo: der Spieler selbst) */
  winnerIds: string[]
  /** Kleinerer Wert = besser (z. B. Züge beim Memory); optional */
  effort?: number
}

export interface GameProps {
  /** Der aktive Spieler, der das Spiel gestartet hat */
  player: Player
  /** Alle Profile, damit das Spiel Mitspieler anbieten kann */
  allPlayers: Player[]
  onFinish: (result: GameResult, playerIds: string[]) => void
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
  status: 'ready' | 'soon'
  component?: LazyExoticComponent<ComponentType<GameProps>>
}

export interface PlayerStats {
  played: number
  won: number
  bestEffort?: number
}

/** stats[playerId][gameId] */
export type StatsMap = Record<string, Record<string, PlayerStats>>
