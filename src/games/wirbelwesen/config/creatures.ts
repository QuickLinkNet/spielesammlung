import type { Element } from './elements.ts'

/**
 * Ein Wirbelwesen. Werte zum Ausbalancieren:
 * kraft = Kampfwert (ca. 250–400) · tempo = wie weit es rollt (1–10) · drall = wie stark es Kurven zieht (1–10).
 * Bild: art/creatures/<id>.webp (fehlt es, wird ein Platzhalter gezeichnet) · 3D: art/models/<id>.glb (optional).
 */
export interface Creature {
  id: string
  name: string
  element: Element
  kraft: number
  tempo: number
  drall: number
}

export const CREATURES: Creature[] = [
  { id: 'flammo', name: 'Flammo', element: 'fire', kraft: 340, tempo: 6, drall: 4 },
  { id: 'blattzahn', name: 'Blattzahn', element: 'plant', kraft: 300, tempo: 4, drall: 9 },
  { id: 'blubbo', name: 'Blubbo', element: 'water', kraft: 320, tempo: 8, drall: 5 },
  { id: 'glutkralle', name: 'Glutkralle', element: 'fire', kraft: 330, tempo: 5, drall: 6 },
  { id: 'moosel', name: 'Moosel', element: 'plant', kraft: 350, tempo: 3, drall: 5 },
  { id: 'wellix', name: 'Wellix', element: 'water', kraft: 290, tempo: 9, drall: 7 },
]

/** Teams je Seite: [unten = du, oben = Gegner]. Später: eigenes Team aus der Sammlung wählen. */
export const TEAMS: readonly [readonly string[], readonly string[]] = [
  ['flammo', 'blattzahn', 'blubbo'],
  ['glutkralle', 'moosel', 'wellix'],
]

export function creatureById(id: string): Creature {
  const found = CREATURES.find((c) => c.id === id)
  if (!found) throw new Error(`Unbekanntes Wirbelwesen: ${id}`)
  return found
}
