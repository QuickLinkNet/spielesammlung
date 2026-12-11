import { PHYSICS } from '../config/balance.ts'
import { advanceBattle, fullThrow, plopp, settle, throwBall } from './match.ts'
import { halt, isMoving, maxRollSteps, step } from './physics.ts'
import type { AbilityEvent, Battle, Body, MatchEvent, MatchState, Plate, Power, ThrowInput, Unit } from './types.ts'

/**
 * Einen Zug komplett nachrechnen – ohne Zeit, ohne Grafik. Spiel und Eule nutzen dieselben Bausteine
 * (throwBall → Rechenschritte → settle → plopp → Kämpfe), das Spiel nur mit Pausen dazwischen.
 */

/** Tiefe Kopie einer Partie: Kugeln zeigen auf die kopierten Wesen, Kampf auf die kopierten Kugeln. */
export function cloneMatch(s: MatchState): MatchState {
  const units = s.units.map((team) => team.map((u) => ({ ...u }))) as [Unit[], Unit[]]
  const plates = s.plates.map((p): Plate => ({ ...p }))
  const bodies = s.bodies.map((b): Body => ({ ...b, unit: units[b.unit.side][b.unit.slot] }))
  const bodyOf = (b: Body) => bodies[s.bodies.indexOf(b)] ?? null
  const copyPower = (p: Power): Power => ({ value: p.value, bonuses: p.bonuses.map((x) => ({ ...x })) })
  const battle: Battle | null = s.battle && {
    ...s.battle,
    plate: plates[s.plates.indexOf(s.battle.plate)],
    fighters: [bodyOf(s.battle.fighters[0]) as Body, bodyOf(s.battle.fighters[1]) as Body],
    power: [copyPower(s.battle.power[0]), copyPower(s.battle.power[1])],
  }
  return {
    ...s, units, plates, bodies, battle,
    selected: [...s.selected], score: [...s.score], modes: [...s.modes], spinSteps: [...s.spinSteps],
    rules: { ...s.rules }, throwsLeft: [...s.throwsLeft],
    thrown: s.thrown ? bodyOf(s.thrown) : null,
    throws: s.throws.map((t) => ({ ...t, kick: t.kick && { ...t.kick } })),
  }
}

/** Rollen lassen, bis alles still liegt – spätestens bis zur Notbremse. Gibt die Zahl der Schritte zurück. */
export function rollOut(s: MatchState, dt = 1 / PHYSICS.stepsPerSecond, out?: AbilityEvent[]): number {
  const max = maxRollSteps(dt)
  let n = 0
  for (; n < max && isMoving(s.bodies); n++) step(s.bodies, s.plates, dt, undefined, out)
  halt(s.bodies)
  return n
}

/**
 * Wurf ausführen und alles danach (§ 2.3): rollen, Rettung, raus/Plopp, Plopp-Effekte (Böe → nachrollen) mit der Güte aus dem Wurf, alle Kämpfe, nächster Zug.
 * Ändert s (vorher cloneMatch, wenn das Original bleiben soll). dt = Schrittweite (Eule leicht rechnet gröber).
 */
export function resolveThrow(s: MatchState, t: ThrowInput, dt = 1 / PHYSICS.stepsPerSecond): MatchEvent[] {
  const events = throwBall(s, t)
  if (events.length === 0) return events
  const fired: AbilityEvent[] = []
  rollOut(s, dt, fired)
  events.push(...fired, ...settle(s))
  if (s.phase === 'plopp') events.push(...plopp(s, fullThrow(t).plopp))
  if (s.phase === 'roll') {
    // Böe hat gepustet: nachrollen, dann wieder settle (ohne Plopp)
    const more: AbilityEvent[] = []
    rollOut(s, dt, more)
    events.push(...more, ...settle(s))
  }
  while (s.phase === 'battle') events.push(...advanceBattle(s))
  return events
}
