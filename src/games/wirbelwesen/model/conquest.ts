import { plateAt } from './physics.ts'
import { bodiesOn } from './rules.ts'
import type { Body, MatchEvent, MatchState, OverReason, Plate, Side, Unit } from './types.ts'

/**
 * Regeln gegen das Im-Kreis-Schubsen (Spieldesign § 4a):
 * Halten/Erobern (allein auf einer Platte einen Gegnerzug überstehen), EIN Wesen zurückrufen, Schlussgong.
 * Nur Zustandsübergänge – match.ts ruft sie am Zugende bzw. Zugbeginn auf.
 */

const other = (side: Side) => (1 - side) as Side

function release(plate: Plate): void {
  plate.held = null
  plate.holder = null
}

function toHand(s: MatchState, b: Body): void {
  s.bodies.splice(s.bodies.indexOf(b), 1)
  b.unit.home = true
}

/**
 * Zugende von mover: Wer steht allein auf einer freien Platte?
 * mover allein (und hielt dort noch nicht) → hält ab jetzt (Event hold).
 * Der Gegner allein mit seinem Halter → hält weiter. Sonst (leer, Halter weg) → nicht gehalten.
 */
export function updateHolds(s: MatchState, mover: Side): MatchEvent[] {
  if (!s.rules.conquer) return []
  const events: MatchEvent[] = []
  for (const plate of s.plates) {
    if (plate.wonBy !== null) { release(plate); continue }
    const on = bodiesOn(s, plate)
    const side = on[0]?.unit.side
    if (side === undefined || on.some((b) => b.unit.side !== side)) { release(plate); continue }
    if (plate.held === side && on.some((b) => b.unit.slot === plate.holder)) continue
    if (side !== mover) { release(plate); continue }
    const holder = [...on].sort((a, b) => a.landed - b.landed)[0]
    plate.held = side
    plate.holder = holder.unit.slot
    events.push({ type: 'hold', plate, side, unit: holder.unit })
  }
  return events
}

/** Zugbeginn von side: jede Platte, die side seit ihrem letzten Zug hält, ist erobert – Wesen zurück in die Hand, kein Herzverlust. */
export function conquer(s: MatchState, side: Side): MatchEvent[] {
  if (!s.rules.conquer) return []
  const events: MatchEvent[] = []
  for (const plate of s.plates) {
    if (plate.held !== side || plate.wonBy !== null) continue
    const on = bodiesOn(s, plate)
    release(plate)
    if (on.length === 0 || on.some((b) => b.unit.side !== side)) continue
    on.forEach((b) => toHand(s, b))
    plate.wonBy = side
    s.score[side]++
    s.lastPlate = side
    events.push({ type: 'conquer', plate, side, units: on.map((b) => b.unit) })
  }
  return events
}

/**
 * Hand leer: EIN Wesen kommt zurück – bevorzugt eins, das sich eine Platte mit einem Team-Kollegen teilt,
 * sonst das, das am frühesten gelandet ist.
 */
export function recallOne(s: MatchState, side: Side): Unit | null {
  const mine = s.bodies.filter((b) => b.unit.side === side && b.unit.hp > 0).sort((a, b) => a.landed - b.landed)
  const plateOf = (b: Body) => plateAt(s.plates, b.x, b.y)
  const shared = mine.find((b) => plateOf(b) && mine.some((m) => m !== b && plateOf(m) === plateOf(b)))
  const pick = shared ?? mine[0]
  if (!pick) return null
  toHand(s, pick)
  return pick.unit
}

/**
 * Schlussgong: mehr Platten gewinnt. Gleichstand → mehr eigene Wesen auf Platten → mehr Herzen →
 * wer die letzte Platte geholt hat → wer NICHT angefangen hat (es gibt immer einen Sieger).
 */
export function gongWinner(s: MatchState): { winner: Side; reason: OverReason } {
  const score: [number, number] = [s.score[0], s.score[1]]
  const by = (f: (side: Side) => number): Side | null => (f(0) === f(1) ? null : f(0) > f(1) ? 0 : 1)
  const field = (side: Side) => s.bodies.filter((b) => b.unit.side === side && plateAt(s.plates, b.x, b.y)).length
  const hearts = (side: Side) => s.units[side].reduce((n, u) => n + u.hp, 0)
  const plates = by((side) => score[side])
  if (plates !== null) return { winner: plates, reason: { kind: 'gong', score, tie: null } }
  const tie = ([['field', by(field)], ['hearts', by(hearts)], ['last', s.lastPlate]] as const).find(([, w]) => w !== null)
  if (tie) return { winner: tie[1] as Side, reason: { kind: 'gong', score, tie: tie[0] } }
  return { winner: other(s.starter), reason: { kind: 'gong', score, tie: 'start' } }
}
