import type { User } from '../../../core/types'
import type { LevelId } from './levels'

export interface RocketPlayer {
  user: User
  level: LevelId
}

export interface RocketConfig {
  players: RocketPlayer[]
  /** Richtige Antworten bis zum Ziel */
  goal: number
}

/** ask = wartet auf Antwort · right/wrong = kurze Auflösung, dann nächste Aufgabe */
export type RocketPhase = 'ask' | 'right' | 'wrong'
