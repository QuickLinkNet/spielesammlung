// Welche Tiere wohnen auf der Insel? Folgt allein aus den Feldern – so sehen alle Geräte dasselbe.
import { BLOCKING, CREATURES } from './catalog.ts'
import type { Creature, Kind, Need } from './catalog.ts'
import { countKinds, neighbors } from './island.ts'
import type { Tiles } from './island.ts'

export interface Progress {
  need: Need
  have: number
}

function haveFor(need: Need, counts: Record<Kind, number>): number {
  if (need.what === 'vielfalt') return Object.values(counts).filter((n) => n > 0).length
  return counts[need.what]
}

export function progressOf(creature: Creature, tiles: Tiles): Progress[] {
  const counts = countKinds(tiles)
  return creature.needs.map((need) => ({ need, have: Math.min(need.n, haveFor(need, counts)) }))
}

export const isHappy = (creature: Creature, tiles: Tiles): boolean =>
  progressOf(creature, tiles).every((p) => p.have >= p.need.n)

/** IDs aller Tiere, deren Wünsche erfüllt sind (in Katalog-Reihenfolge). */
export function residents(tiles: Tiles): string[] {
  return CREATURES.filter((c) => isHappy(c, tiles)).map((c) => c.id)
}

/** Der nächste Gast mit Wunsch – oder null, wenn alle eingezogen sind. */
export function nextWish(tiles: Tiles): Creature | null {
  return CREATURES.find((c) => !isHappy(c, tiles)) ?? null
}

/** Neu eingezogen seit dem letzten Stand? */
export function arrivals(before: string[], after: string[]): string[] {
  const old = new Set(before)
  return after.filter((id) => !old.has(id))
}

export const walkable = (tiles: Tiles, index: number): boolean => {
  const t = tiles[index]
  return !!t && t.g !== 'wasser' && !(t.i && BLOCKING.includes(t.i))
}

/** Lieblingsfeld: dort, wo erfüllt wurde, was sich das Tier gewünscht hat. */
export function homeTile(creature: Creature, tiles: Tiles): number {
  const wanted = creature.needs.map((n) => n.what)
  const match = (i: number) => wanted.some((w) => tiles[i].g === w || tiles[i].i === w)
  const fits = (i: number) => {
    if (creature.habitat === 'wasser') return tiles[i].g === 'wasser'
    if (creature.habitat === 'hochsitz') return tiles[i].i === 'tanne' || tiles[i].i === 'baum'
    if (creature.habitat === 'luft') return true
    return walkable(tiles, i)
  }
  const indices = tiles.map((_, i) => i)
  // erst ein passendes Feld direkt am Gewünschten, dann irgendein passendes
  const near = indices.find((i) => fits(i) && (match(i) || neighbors(i).some(match)))
  return near ?? indices.find(fits) ?? Math.floor(tiles.length / 2)
}

/** Nächstes Ziel für einen kleinen Spaziergang (Nachbarfeld im passenden Lebensraum). */
export function nextStep(creature: Creature, tiles: Tiles, from: number, rng: () => number): number {
  const ok = (i: number) => {
    if (creature.habitat === 'wasser') return tiles[i].g === 'wasser'
    if (creature.habitat === 'hochsitz') return tiles[i].i === 'tanne' || tiles[i].i === 'baum'
    if (creature.habitat === 'luft') return true
    return walkable(tiles, i)
  }
  const options = neighbors(from).filter(ok)
  if (options.length === 0) return from
  return options[Math.floor(rng() * options.length) % options.length]
}
