import { OWL } from '../config/balance.ts'
import type { OwlLevel } from '../config/balance.ts'
import { CREATURES, creatureById, TEAM_SIZE } from '../config/creatures.ts'
import type { Creature } from '../config/creatures.ts'
import { BEATS, beatenBy } from '../config/elements.ts'
import type { Element } from '../config/elements.ts'
import type { Rng } from './seed.ts'

/**
 * Team-Wahl als reine Rechnung: ein Team ist eine Liste von Wesen-ids, Platz 0 = Anführer (Krone).
 * Der Anführer färbt die eigenen Element-Platten (el1/el2). Jedes Wesen gibt es pro Partie nur einmal.
 */
export type Team = readonly string[]

const known = new Set(CREATURES.map((c) => c.id))

/** Vollständiges, gültiges Team: TEAM_SIZE verschiedene, bekannte Wesen (z. B. aus dem Speicher). */
export function isTeam(ids: unknown): ids is Team {
  return Array.isArray(ids) && ids.length === TEAM_SIZE && new Set(ids).size === TEAM_SIZE && ids.every((id) => known.has(id))
}

/** Antippen: rein (hinten anstellen) oder wieder raus. Volles Team nimmt niemanden mehr auf. */
export function toggle(team: Team, id: string): Team {
  if (team.includes(id)) return team.filter((x) => x !== id)
  if (team.length >= TEAM_SIZE || !known.has(id)) return team
  return [...team, id]
}

/** Zum Anführer machen: das Wesen rückt auf Platz 1, die anderen behalten ihre Reihenfolge. */
export function makeLeader(team: Team, id: string): Team {
  return team.includes(id) ? [id, ...team.filter((x) => x !== id)] : team
}

export const leaderElement = (team: Team): Element => creatureById(team[0]).element

function pickOne<T>(list: readonly T[], rng: Rng): T | undefined {
  return list[Math.floor(rng() * list.length)]
}

/** Füllt das Team zufällig auf – bevorzugt Elemente, die es noch nicht hat. */
function fill(team: string[], pool: readonly Creature[], rng: Rng): string[] {
  while (team.length < TEAM_SIZE) {
    const free = pool.filter((c) => !team.includes(c.id))
    const els = new Set(team.map((id) => creatureById(id).element))
    const fresh = free.filter((c) => !els.has(c.element))
    const next = pickOne(fresh.length ? fresh : free, rng)
    if (!next) break
    team.push(next.id)
  }
  return team
}

/** Zufall 🎲: drei Wesen mit verschiedenen Elementen (ohne die ausgeschlossenen). */
export function randomTeam(rng: Rng, exclude: readonly string[] = []): Team {
  return fill([], CREATURES.filter((c) => !exclude.includes(c.id)), rng)
}

/**
 * Die Eule wählt aus den übrigen Wesen. Leicht: zufällig, drei verschiedene Elemente.
 * Schlau: kontert – ihr Anführer schlägt deinen Anführer, ihr 2. Wesen dein 2. Wesen, das 3. ist frei.
 */
export function owlDraft(mine: Team, level: OwlLevel, rng: Rng): Team {
  const pool = CREATURES.filter((c) => !mine.includes(c.id))
  const team: string[] = []
  if (OWL[level].counterPick) {
    for (const target of mine.slice(0, 2)) {
      const want = beatenBy(creatureById(target).element)
      const pick = pickOne(pool.filter((c) => c.element === want && !team.includes(c.id)), rng)
      if (pick) team.push(pick.id)
    }
  }
  return fill(team, pool, rng)
}

/** Für die Anzeige: welches Wesen aus `foes` schlägt dieses Element? (Index oder null) */
export function counterIndex(el: Element, foes: Team): number | null {
  const k = foes.findIndex((id) => BEATS[el] === creatureById(id).element)
  return k < 0 ? null : k
}
