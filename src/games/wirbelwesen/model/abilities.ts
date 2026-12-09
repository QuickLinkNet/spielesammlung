import { ABILITY } from '../config/abilities.ts'
import type { AbilityId } from '../config/abilities.ts'
import { PHYSICS } from '../config/balance.ts'
import type { AbilityEvent, Body, Unit } from './types.ts'

/**
 * Fähigkeiten – reine Bausteine ohne Physik-Abhängigkeit (die Physik nutzt sie, keine Kreis-Importe).
 * Wirkungen nach dem Rollen (Rettung, Plopp, Kampf) stecken in abilityEffects.ts.
 */

export const has = (b: Body, id: AbilityId) => b.unit.creature.ability === id

export function abilityEvent(unit: Unit, x: number, y: number, target?: Unit): AbilityEvent {
  const e: AbilityEvent = { type: 'ability', ability: unit.creature.ability, side: unit.side, unit, x, y }
  if (target) e.target = target
  return e
}

/** Fähigkeit dieser Kugel hat ausgelöst – je Wurf nur einmal gemeldet (out = Sammelliste, fehlt bei der Zielhilfe). */
export function fireOnce(b: Body, out?: AbilityEvent[]): void {
  const id = b.unit.creature.ability
  if (b.fired?.includes(id)) return
  b.fired = [...(b.fired ?? []), id]
  out?.push(abilityEvent(b.unit, b.x, b.y))
}

/** Glutrempler: rollt schwerer (Faktor auf die Blitzstart-Wucht). */
export const rollMass = (b: Body) => (has(b, 'glutrempler') ? ABILITY.glutrempler.mass : 1)

/** Flummi: Abprall an der Bande (nur rollend). */
export const wallBounceOf = (b: Body) => (!b.open && has(b, 'flummi') ? ABILITY.flummi.wallBounce : PHYSICS.wallBounce)

/** Superkurve: Drall-Rest nach 1 s. */
export const spinDecayOf = (b: Body) => (has(b, 'superkurve') ? ABILITY.superkurve.spinDecay : PHYSICS.spinDecay)

/** Hopser: Kugel ist gerade in der Luft (keine Zusammenstöße). */
export const airborne = (b: Body) => (b.air ?? 0) > 0

const keyOf = (b: Body) => `${b.unit.side}:${b.unit.slot}`
const rolling = (b: Body) => b.vx !== 0 || b.vy !== 0

/**
 * Hopser: noch nicht verbraucht und rollend → beim ersten Kontakt mit `other` abheben.
 * Danach fliegt sie über genau diese Kugel, bis sie sich nicht mehr überlappen (solange sie rollt).
 * Gibt true zurück, wenn der Zusammenstoß ausfällt.
 */
export function tryHop(b: Body, other: Body, out?: AbilityEvent[]): boolean {
  if (b.hopOver === keyOf(other) && rolling(b)) return true
  if (b.open || b.hopped || !has(b, 'hopser') || !rolling(b)) return false
  b.hopped = true
  b.hopOver = keyOf(other)
  b.air = ABILITY.hopser.air
  fireOnce(b, out)
  return true
}

/** Hopser gelandet: überlappen sich die beiden nicht mehr, stoßen sie wieder ganz normal zusammen. */
export function clearHop(a: Body, b: Body): void {
  if (a.hopOver === keyOf(b)) a.hopOver = undefined
  if (b.hopOver === keyOf(a)) b.hopOver = undefined
}

/** Superkurve meldet sich beim Wurf, wenn Drall drauf ist (sonst merkt man sie nicht). */
export const curvesNow = (unit: Unit, spin: number) => unit.creature.ability === 'superkurve' && Math.abs(spin) >= 0.2
