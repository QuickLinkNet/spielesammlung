import type { AbilityId } from './abilities.ts'
import type { Element } from './elements.ts'

/**
 * Ein Wirbelwesen. Werte zum Ausbalancieren (Budget: kraft/10 + tempo + drall = 43–45):
 * kraft = Kampfwert (ca. 250–400) · tempo = wie weit es rollt (1–10) · drall = wie stark es Kurven zieht (1–10).
 * ability = Fähigkeit (config/abilities.ts). Bild: art/creatures/<id>.webp (fehlt es: Platzhalter) · 3D: art/models/<id>.glb.
 */
export interface Creature {
  id: string
  name: string
  element: Element
  kraft: number
  tempo: number
  drall: number
  ability: AbilityId
}

/** Reihenfolge = Team-Wahl: je zwei Wesen pro Element, Natur-Kreis zuerst. */
export const CREATURES: Creature[] = [
  { id: 'flammo', name: 'Flammo', element: 'fire', kraft: 320, tempo: 6, drall: 5, ability: 'mutflamme' },
  { id: 'glutkralle', name: 'Glutkralle', element: 'fire', kraft: 330, tempo: 5, drall: 6, ability: 'glutrempler' },
  { id: 'blattzahn', name: 'Blattzahn', element: 'earth', kraft: 325, tempo: 4, drall: 8, ability: 'superkurve' },
  { id: 'moosel', name: 'Moosel', element: 'earth', kraft: 320, tempo: 5, drall: 7, ability: 'wurzelfest' },
  { id: 'blubbo', name: 'Blubbo', element: 'water', kraft: 320, tempo: 8, drall: 5, ability: 'schwapp' },
  { id: 'wellix', name: 'Wellix', element: 'water', kraft: 320, tempo: 8, drall: 5, ability: 'flummi' },
  { id: 'glimmi', name: 'Glimmi', element: 'light', kraft: 310, tempo: 9, drall: 5, ability: 'zielstrahl' },
  { id: 'strahlhorn', name: 'Strahlhorn', element: 'light', kraft: 340, tempo: 5, drall: 5, ability: 'leuchtkrone' },
  { id: 'huschel', name: 'Huschel', element: 'shadow', kraft: 295, tempo: 8, drall: 6, ability: 'buh' },
  { id: 'mondpfote', name: 'Mondpfote', element: 'shadow', kraft: 335, tempo: 4, drall: 6, ability: 'platztausch' },
  { id: 'pustel', name: 'Pustel', element: 'wind', kraft: 315, tempo: 8, drall: 5, ability: 'hopser' },
  { id: 'federsaus', name: 'Federsaus', element: 'wind', kraft: 325, tempo: 6, drall: 6, ability: 'boee' },
]

/** Teams je Seite [du, Gegner], Platz 1 = Anführer. Gilt beim ersten Mal und in Tests. */
export const DEFAULT_TEAMS: readonly [readonly string[], readonly string[]] = [
  ['flammo', 'blattzahn', 'blubbo'],
  ['glutkralle', 'moosel', 'wellix'],
]

/** So viele Wesen hat ein Team. */
export const TEAM_SIZE = 3

export function creatureById(id: string): Creature {
  const found = CREATURES.find((c) => c.id === id)
  if (!found) throw new Error(`Unbekanntes Wirbelwesen: ${id}`)
  return found
}
