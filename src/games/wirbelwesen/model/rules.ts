import { SCORING } from '../config/balance.ts'
import { BEATS } from '../config/elements.ts'
import { plateAt } from './physics.ts'
import { starOf } from './tricks.ts'
import type { Battle, Body, MatchState, Plate, Power, Side } from './types.ts'

/** Kampfwert eines Wesens auf einer Platte gegen einen Gegner – mit allen Boni zum Anzeigen. */
export function powerOf(me: Body, plate: Plate, foe: Body): Power {
  const bonuses: Power['bonuses'] = []
  const el = me.unit.creature.element
  if (plate.kind === el) bonuses.push({ kind: 'plate', amount: SCORING.plateBonus })
  if (BEATS[el] === foe.unit.creature.element) bonuses.push({ kind: 'element', amount: SCORING.elementBonus })
  if (plate.kind === 'shield' && me.landed < foe.landed) bonuses.push({ kind: 'first', amount: SCORING.shieldBonus })
  if (me.plopp > 0) bonuses.push({ kind: 'star', amount: starOf(me.plopp) })
  return { value: me.unit.creature.kraft + bonuses.reduce((s, b) => s + b.amount, 0), bonuses }
}

/** Gleichstand: wer zuerst auf der Platte war, gewinnt. */
export function winnerOf(fighters: [Body, Body], power: [Power, Power]): Side {
  if (power[0].value === power[1].value) return fighters[0].landed < fighters[1].landed ? 0 : 1
  return power[0].value > power[1].value ? 0 : 1
}

export const bodiesOn = (s: MatchState, plate: Plate) => s.bodies.filter((b) => b.open && plateAt(s.plates, b.x, b.y) === plate)

/** Erste Platte, auf der beide Seiten stehen → Kampf (je Seite das stärkste Wesen). */
export function findBattle(s: MatchState): Battle | null {
  for (const plate of s.plates) {
    if (plate.wonBy !== null) continue
    const on = bodiesOn(s, plate)
    const strongest = (side: Side) => on.filter((b) => b.unit.side === side).sort((a, b) => b.unit.creature.kraft - a.unit.creature.kraft)[0]
    const a = strongest(0), b = strongest(1)
    if (!a || !b) continue
    const fighters: [Body, Body] = [a, b]
    const power: [Power, Power] = [powerOf(a, plate, b), powerOf(b, plate, a)]
    return { plate, fighters, power, winner: winnerOf(fighters, power), step: 0 }
  }
  return null
}
