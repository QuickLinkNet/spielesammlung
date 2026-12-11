import type { Lesson } from '../types.ts'
import { blitzstart } from './blitzstart.ts'
import { drall } from './drall.ts'
import { elemente } from './elemente.ts'
import { erobern } from './erobern.ts'
import { faehigkeiten } from './faehigkeiten.ts'
import { platte } from './platte.ts'
import { superPlopp } from './superPlopp.ts'
import { team } from './team.ts'
import { ziehen } from './ziehen.ts'
import { zuruecklegen } from './zuruecklegen.ts'

/**
 * Alle Lektionen der Übungswiese – Reihenfolge = Pfad auf der Karte.
 * Neue Lektion: Datei in diesem Ordner anlegen und hier eintragen (siehe LIESMICH).
 */
export const LESSONS: readonly Lesson[] = [
  ziehen,
  zuruecklegen,
  drall,
  platte,
  blitzstart,
  superPlopp,
  elemente,
  team,
  faehigkeiten,
  erobern,
]

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id)
}
