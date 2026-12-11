import { PLATES } from '../config/arena.ts'
import type { PlateSlot } from '../config/arena.ts'
import { SCORING, THROW } from '../config/balance.ts'
import { creatureById, DEFAULT_TEAMS } from '../config/creatures.ts'
import type { Element } from '../config/elements.ts'
import { SPIN_START } from '../config/tricks.ts'
import type { TrickLevel } from '../config/tricks.ts'
import { abilityEvent, curvesNow } from './abilities.ts'
import { battleAbilityEvents, ploppEffects, rescue } from './abilityEffects.ts'
import { makeBody, plateAt } from './physics.ts'
import { conquer, gongWinner, recallOne, updateHolds } from './conquest.ts'
import { bodiesOn, findBattle } from './rules.ts'
import type { Team } from './teams.ts'
import { clampStep } from './tricks.ts'
import type { Body, Grade, MatchEvent, MatchState, OverReason, Plate, Rules, Side, Throw, ThrowInput, Unit } from './types.ts'

/**
 * Ablauf einer Partie als reine Zustandsübergänge (ohne Zeit, ohne Grafik):
 * zielen → werfen → rollen (physics) → settle (raus/Plopp-Ring) → plopp → evtl. Kampf → nächster Zug.
 * Jede Funktion ändert den Zustand und meldet, was passiert ist (für Ton, Text, Funken).
 * Halten/Erobern, Zurückrufen und Schlussgong stehen in conquest.ts.
 */

/** Normale Partie: Erobern und Wurf-Zähler an. */
export const FULL_RULES: Rules = { conquer: true, throwLimit: true }

/** teams = Wesen-ids je Seite [du, Gegner], Platz 0 = Anführer: färbt die Element-Platten (el1 unten, el2 oben). */
export function newMatch(starter: Side, modes: [TrickLevel, TrickLevel] = ['normal', 'normal'],
  teams: readonly [Team, Team] = DEFAULT_TEAMS, rules: Rules = FULL_RULES): MatchState {
  const units = teams.map((team, side) => team.map((id, slot): Unit => ({
    creature: creatureById(id), side: side as Side, slot, home: true, hp: SCORING.hearts,
  }))) as [Unit[], Unit[]]
  const leaders: [Element, Element] = [units[0][0].creature.element, units[1][0].creature.element]
  return {
    phase: 'aim', turn: starter, units,
    plates: PLATES.map((p, id) => plateFrom(p, id, leaders)),
    bodies: [], selected: [0, 0], score: [0, 0], landings: 0, thrown: null, battle: null, winner: null,
    modes: [...modes], spinSteps: [SPIN_START, SPIN_START], throws: [],
    rules: { ...rules }, throwsLeft: [SCORING.throwsPerSide, SCORING.throwsPerSide], starter, lastPlate: null,
  }
}

/** Platz → Platte: el1/el2 bekommen das Element des jeweiligen Anführers. */
function plateFrom(p: PlateSlot, id: number, leaders: [Element, Element]): Plate {
  const leader: Side | null = p.kind === 'el1' ? 0 : p.kind === 'el2' ? 1 : null
  const kind = p.kind === 'el1' || p.kind === 'el2' ? leaders[leader as Side] : p.kind
  return { id, x: p.x, y: p.y, kind, leader, wonBy: null, held: null, holder: null }
}

/** Drall-Rad: Stufe für eine Seite merken (gilt bis sie sie wieder ändert). */
export function setSpin(s: MatchState, side: Side, step: number): number {
  s.spinSteps[side] = clampStep(step)
  return s.spinSteps[side]
}

const clampGrade = (g: number | undefined): Grade => (g === 1 || g === 2 ? g : 0)

/** Wurf vervollständigen: alte Würfe ohne Tricks gelten als „normal, kein Kick, kein Mega“. */
export function fullThrow(t: ThrowInput): Throw {
  return { slot: t.slot, power: t.power, angle: t.angle, spin: t.spin,
    start: clampGrade(t.start), kick: t.kick ?? null, plopp: clampGrade(t.plopp), mega: t.mega ?? false }
}

/** Wesen, die gerade geworfen werden können. */
export const hand = (s: MatchState, side: Side) => s.units[side].filter((u) => u.home && u.hp > 0)

/** Würfe übrig (null = ohne Wurf-Zähler) */
export const throwsLeft = (s: MatchState, side: Side): number | null => (s.rules.throwLimit ? s.throwsLeft[side] : null)

export const canThrow = (s: MatchState) => s.phase === 'aim' && hand(s, s.turn).length > 0 && throwsLeft(s, s.turn) !== 0

export function select(s: MatchState, side: Side, slot: number): boolean {
  if (!hand(s, side).some((u) => u.slot === slot)) return false
  s.selected[side] = slot
  return true
}

export function throwBall(s: MatchState, input: ThrowInput): MatchEvent[] {
  const t = fullThrow(input)
  const unit = s.units[s.turn][t.slot]
  if (!canThrow(s) || !unit || !unit.home || unit.hp <= 0) return []
  unit.home = false
  if (s.rules.throwLimit) s.throwsLeft[s.turn]--
  const power = Math.max(0, Math.min(THROW.maxPower, t.power)), spin = Math.max(-1, Math.min(1, t.spin))
  const body = makeBody(unit, power, t.angle, spin, t.start)
  // neuer Wurf: jede Fähigkeit darf sich wieder einmal melden
  for (const b of s.bodies) b.fired = undefined
  s.bodies.push(body)
  s.thrown = body
  s.throws.push({ ...t, plopp: 0 })
  s.phase = 'roll'
  const events: MatchEvent[] = [{ type: 'throw', side: s.turn, unit, start: t.start, spin }]
  if (curvesNow(unit, spin)) {
    body.fired = [unit.creature.ability]
    events.push(abilityEvent(unit, body.x, body.y))
  }
  return events
}

function removeBody(s: MatchState, b: Body): void {
  s.bodies.splice(s.bodies.indexOf(b), 1)
  b.unit.home = true
}

function open(s: MatchState, b: Body, grade: Grade): MatchEvent {
  b.open = true
  b.landed = ++s.landings
  b.plopp = grade
  return { type: 'plopp', body: b, grade, plate: plateAt(s.plates, b.x, b.y) }
}

/**
 * Alles liegt still: erst Rettungs-Fähigkeiten (Schwapp, Platztausch), dann neben den Platten → zurück in die Hand. Liegt die geworfene Kugel auf einer Platte,
 * kommt der Plopp-Ring (Phase plopp, weiter mit plopp()). Sonst gleich Kampf oder nächster Zug.
 */
export function settle(s: MatchState): MatchEvent[] {
  const events: MatchEvent[] = rescue(s)
  for (const b of [...s.bodies]) {
    if (!plateAt(s.plates, b.x, b.y)) {
      events.push(b === s.thrown ? { type: 'miss', unit: b.unit } : { type: 'pushedOut', unit: b.unit })
      removeBody(s, b)
    } else if (!b.open && b !== s.thrown) events.push(open(s, b, b.plopp))
  }
  if (s.thrown && s.bodies.includes(s.thrown)) {
    s.phase = 'plopp'
    return events
  }
  s.thrown = null
  return [...events, ...startBattleOrNext(s)]
}

/** Plopp-Ring vorbei (Tipp oder Zeit um): Kugel öffnet sich mit Güte, Wurf ist komplett, dann evtl. Kampf. */
export function plopp(s: MatchState, grade: Grade): MatchEvent[] {
  const b = s.thrown
  if (s.phase !== 'plopp' || !b) return []
  const last = s.throws[s.throws.length - 1]
  if (last) last.plopp = grade
  s.thrown = null
  const opened = open(s, b, grade)
  // Plopp-Effekte: Böe pustet Gegner weg → kurz nachrollen (Phase roll), danach settle ohne Plopp
  const fx = ploppEffects(s, b)
  if (fx.pushed) {
    s.phase = 'roll'
    return [opened, ...fx.events]
  }
  return [opened, ...fx.events, ...startBattleOrNext(s)]
}

function startBattleOrNext(s: MatchState): MatchEvent[] {
  const battle = findBattle(s)
  if (!battle) return nextTurn(s)
  s.battle = battle
  s.phase = 'battle'
  return [{ type: 'battle', battle }, ...battleAbilityEvents(s, battle)]
}

/** Kampf einen Schritt weiter; nach dem letzten Schritt: Platte vergeben, Verlierer −1 ♥. */
export function advanceBattle(s: MatchState): MatchEvent[] {
  const battle = s.battle
  if (s.phase !== 'battle' || !battle) return []
  if (battle.step < 2) {
    battle.step = (battle.step + 1) as 1 | 2
    return [{ type: 'battleStep', battle }]
  }
  const { plate, winner, fighters } = battle
  const loser = fighters[1 - winner].unit
  for (const b of bodiesOn(s, plate)) removeBody(s, b)
  plate.wonBy = winner
  s.score[winner]++
  s.lastPlate = winner
  loser.hp--
  s.battle = null
  const won: MatchEvent = { type: 'plateWon', plate, side: winner, exhausted: loser.hp <= 0 ? loser : null, battle }
  if (s.score[winner] >= SCORING.platesToWin) return [won, ...finish(s, winner, { kind: 'plates' })]
  return [won, ...startBattleOrNext(s)]
}

function finish(s: MatchState, winner: Side, reason: OverReason): MatchEvent[] {
  s.phase = 'over'
  s.winner = winner
  return [{ type: 'over', winner, reason }]
}

/** Zug zu Ende: erst Halten prüfen (wer steht allein?), dann ist die andere Seite dran. */
export function nextTurn(s: MatchState): MatchEvent[] {
  return [...updateHolds(s, s.turn), ...beginTurn(s, (1 - s.turn) as Side)]
}

/**
 * Zugbeginn: gehaltene Platten erobern → evtl. Sieg; keine Würfe mehr → Schlussgong (beide leer) oder weiter
 * zur anderen Seite (ihr Halten hat diesen Zug „überstanden“); Hand leer → EIN Wesen zurück.
 */
function beginTurn(s: MatchState, side: Side): MatchEvent[] {
  const foe = (1 - side) as Side
  s.turn = side
  if (!s.units[side].some((u) => u.hp > 0)) return finish(s, foe, { kind: 'out' })
  const events = conquer(s, side)
  if (s.score[side] >= SCORING.platesToWin) return [...events, ...finish(s, side, { kind: 'plates' })]
  if (throwsLeft(s, side) === 0) {
    if (throwsLeft(s, foe) === 0) {
      const { winner, reason } = gongWinner(s)
      return [...events, ...finish(s, winner, reason)]
    }
    return [...events, { type: 'pass', side }, ...beginTurn(s, foe)]
  }
  if (hand(s, side).length === 0) {
    const unit = recallOne(s, side)
    if (unit) events.push({ type: 'recall', side, unit })
  }
  if (!hand(s, side).some((u) => u.slot === s.selected[side])) s.selected[side] = hand(s, side)[0].slot
  s.phase = 'aim'
  return [...events, { type: 'turn', side, left: throwsLeft(s, side) }]
}
