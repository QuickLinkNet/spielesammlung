import { PLATES } from '../config/arena.ts'
import { SCORING, THROW } from '../config/balance.ts'
import { creatureById, TEAMS } from '../config/creatures.ts'
import { makeBody, plateAt } from './physics.ts'
import { bodiesOn, findBattle } from './rules.ts'
import type { Body, MatchEvent, MatchState, Side, Throw, Unit } from './types.ts'

/**
 * Ablauf einer Partie als reine Zustandsübergänge (ohne Zeit, ohne Grafik):
 * zielen → werfen → rollen (physics) → settle (aufploppen/raus) → evtl. Kampf → nächster Zug.
 * Jede Funktion ändert den Zustand und meldet, was passiert ist (für Ton, Text, Funken).
 */

export function newMatch(starter: Side): MatchState {
  const units = TEAMS.map((team, side) => team.map((id, slot): Unit => ({
    creature: creatureById(id), side: side as Side, slot, home: true, hp: SCORING.hearts,
  }))) as [Unit[], Unit[]]
  return {
    phase: 'aim', turn: starter, units,
    plates: PLATES.map((p, id) => ({ ...p, id, wonBy: null })),
    bodies: [], selected: [0, 0], score: [0, 0], landings: 0, thrown: null, battle: null, winner: null,
  }
}

/** Wesen, die gerade geworfen werden können. */
export const hand = (s: MatchState, side: Side) => s.units[side].filter((u) => u.home && u.hp > 0)

export const canThrow = (s: MatchState) => s.phase === 'aim' && hand(s, s.turn).length > 0

export function select(s: MatchState, side: Side, slot: number): boolean {
  if (!hand(s, side).some((u) => u.slot === slot)) return false
  s.selected[side] = slot
  return true
}

export function throwBall(s: MatchState, t: Throw): MatchEvent[] {
  const unit = s.units[s.turn][t.slot]
  if (!canThrow(s) || !unit || !unit.home || unit.hp <= 0) return []
  unit.home = false
  const power = Math.max(0, Math.min(THROW.maxPower, t.power))
  const body = makeBody(unit, power, t.angle, Math.max(-1, Math.min(1, t.spin)))
  s.bodies.push(body)
  s.thrown = body
  s.phase = 'roll'
  return [{ type: 'throw', side: s.turn, unit }]
}

function removeBody(s: MatchState, b: Body): void {
  s.bodies.splice(s.bodies.indexOf(b), 1)
  b.unit.home = true
}

/** Alles liegt still: neben den Platten → zurück in die Hand, auf einer Platte → Plopp, dann evtl. Kampf. */
export function settle(s: MatchState): MatchEvent[] {
  const events: MatchEvent[] = []
  for (const b of [...s.bodies]) {
    if (!plateAt(s.plates, b.x, b.y)) {
      events.push(b === s.thrown ? { type: 'miss', unit: b.unit } : { type: 'pushedOut', unit: b.unit })
      removeBody(s, b)
    } else if (!b.open) {
      b.open = true
      b.landed = ++s.landings
      events.push({ type: 'plopp', body: b })
    }
  }
  s.thrown = null
  return [...events, ...startBattleOrNext(s)]
}

function startBattleOrNext(s: MatchState): MatchEvent[] {
  const battle = findBattle(s)
  if (!battle) return nextTurn(s)
  s.battle = battle
  s.phase = 'battle'
  return [{ type: 'battle', battle }]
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
  loser.hp--
  s.battle = null
  const won: MatchEvent = { type: 'plateWon', plate, side: winner, exhausted: loser.hp <= 0 ? loser : null }
  if (s.score[winner] >= SCORING.platesToWin) return [won, ...finish(s, winner)]
  return [won, ...startBattleOrNext(s)]
}

function finish(s: MatchState, winner: Side): MatchEvent[] {
  s.phase = 'over'
  s.winner = winner
  return [{ type: 'over', winner }]
}

export function nextTurn(s: MatchState): MatchEvent[] {
  const side = (1 - s.turn) as Side
  s.turn = side
  if (!s.units[side].some((u) => u.hp > 0)) return finish(s, (1 - side) as Side)
  const events: MatchEvent[] = []
  if (hand(s, side).length === 0) {
    // Alle eigenen Wesen stehen auf dem Feld: zurückrufen, damit wieder geworfen werden kann.
    for (const b of s.bodies.filter((x) => x.unit.side === side)) removeBody(s, b)
    events.push({ type: 'recall', side })
  }
  if (!hand(s, side).some((u) => u.slot === s.selected[side])) s.selected[side] = hand(s, side)[0].slot
  s.phase = 'aim'
  return [...events, { type: 'turn', side }]
}
