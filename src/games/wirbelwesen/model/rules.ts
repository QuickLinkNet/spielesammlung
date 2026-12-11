import { ABILITY } from '../config/abilities.ts'
import { SCORING } from '../config/balance.ts'
import { advantageOf } from '../config/elements.ts'
import { has } from './abilities.ts'
import { crownFor } from './abilityEffects.ts'
import { plateAt } from './physics.ts'
import { starOf } from './tricks.ts'
import type { Battle, Body, MatchState, Plate, Power, Side } from './types.ts'

/**
 * Kampfwert eines Wesens auf einer Platte gegen einen Gegner – mit allen Boni (und „müde“) zum Anzeigen.
 * field = Kugeln + Platten der Partie (für Leuchtkrone eines Team-Kollegen); ohne field keine Krone.
 */
export function powerOf(me: Body, plate: Plate, foe: Body, field?: Pick<MatchState, 'bodies' | 'plates'>): Power {
  const bonuses: Power['bonuses'] = []
  const el = me.unit.creature.element
  if (plate.kind === el) bonuses.push({ kind: 'plate', amount: SCORING.plateBonus })
  if (advantageOf(el, foe.unit.creature.element) === 0) bonuses.push({ kind: 'element', amount: SCORING.elementBonus })
  if (plate.kind === 'shield' && me.landed < foe.landed) bonuses.push({ kind: 'first', amount: SCORING.shieldBonus })
  if (me.plopp > 0) bonuses.push({ kind: 'star', amount: starOf(me.plopp) })
  if (has(me, 'mutflamme') && me.landed > foe.landed) bonuses.push({ kind: 'mutflamme', amount: ABILITY.mutflamme })
  if (field && crownFor(field, me)) bonuses.push({ kind: 'krone', amount: ABILITY.leuchtkrone })
  if (has(foe, 'buh')) bonuses.push({ kind: 'buh', amount: -ABILITY.buh })
  const missing = Math.max(0, SCORING.hearts - me.unit.hp)
  if (missing > 0) bonuses.push({ kind: 'tired', amount: -missing * SCORING.tiredPerHeart })
  return { value: me.unit.creature.kraft + bonuses.reduce((s, b) => s + b.amount, 0), bonuses }
}

/** Gleichstand: wer zuerst auf der Platte war, gewinnt. */
export function winnerOf(fighters: [Body, Body], power: [Power, Power]): Side {
  if (power[0].value === power[1].value) return fighters[0].landed < fighters[1].landed ? 0 : 1
  return power[0].value > power[1].value ? 0 : 1
}

export const bodiesOn = (s: MatchState, plate: Plate) => s.bodies.filter((b) => b.open && plateAt(s.plates, b.x, b.y) === plate)

/** Wer kämpft für eine Seite? Das Wesen mit dem höchsten Gesamtwert (inkl. Boni) gegen die Gegner auf der Platte. */
export function champion(s: Pick<MatchState, 'bodies' | 'plates'>, mine: Body[], foes: Body[], plate: Plate): Body | undefined {
  const best = (b: Body) => Math.max(...foes.map((f) => powerOf(b, plate, f, s).value))
  return [...mine].sort((a, b) => best(b) - best(a) || a.landed - b.landed)[0]
}

/** Erste Platte, auf der beide Seiten stehen → Kampf (je Seite das stärkste Wesen). */
export function findBattle(s: MatchState): Battle | null {
  for (const plate of s.plates) {
    if (plate.wonBy !== null) continue
    const on = bodiesOn(s, plate)
    const side0 = on.filter((b) => b.unit.side === 0), side1 = on.filter((b) => b.unit.side === 1)
    const a = champion(s, side0, side1, plate), b = champion(s, side1, side0, plate)
    if (!a || !b) continue
    const fighters: [Body, Body] = [a, b]
    const power: [Power, Power] = [powerOf(a, plate, b, s), powerOf(b, plate, a, s)]
    const advantage = advantageOf(a.unit.creature.element, b.unit.creature.element)
    return { plate, fighters, power, winner: winnerOf(fighters, power), advantage, step: 0 }
  }
  return null
}
