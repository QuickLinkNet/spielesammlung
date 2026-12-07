import { createContext, useContext } from 'react'
import type { User } from '../types'

/**
 * Lern-Duell online: jedes Gerät spielt seine eigene Runde (auf seiner Stufe), meldet jede Antwort
 * und sieht, wie weit die anderen sind. Fehlt der Kontext, läuft das Spiel ganz normal allein.
 */
export interface Duel {
  goal: number
  /** Alle im Duell (auch man selbst), mit Stand vom Server */
  racers: { user: User; solved: number }[]
  meId: number
  /** Jemand ist am Ziel – die eigene Runde endet sofort */
  over: boolean
  /** Eine Aufgabe ist entschieden (Fehlgriffe beim Wortbauen zählen nicht) */
  report: (correct: boolean) => void
}

export const DuelContext = createContext<Duel | null>(null)

export const useDuel = () => useContext(DuelContext)
