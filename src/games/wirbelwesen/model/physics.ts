import { ARENA, LAUNCH, PLATE_SIZE } from '../config/arena.ts'
import { BALL, PHYSICS, THROW } from '../config/balance.ts'
import { ABILITY } from '../config/abilities.ts'
import { airborne, clearHop, fireOnce, has, rollMass, spinDecayOf, tryHop, wallBounceOf } from './abilities.ts'
import { wuchtOf } from './tricks.ts'
import type { AbilityEvent, Body, Grade, Hit, Plate, Unit } from './types.ts'

/**
 * Mini-Physik der Kugeln: Rollen mit Reibung, Drall-Kurve, runde Bande, Stöße.
 * Rein und deterministisch – gleiche Würfe ergeben auf jedem Gerät dasselbe.
 */

export const radiusOf = (b: Body) => (b.open ? BALL.open : BALL.closed)
/** Offen = schwerer (steht fest) · rollend = Blitzstart-Wucht (1 / 1,3 / 1,6), Glutrempler ×2 */
const massOf = (b: Body) => (b.open ? BALL.openMass : wuchtOf(b.start) * rollMass(b))

/** Freie Platte unter dem Punkt (vergebene Platten sind weg). */
export function plateAt(plates: readonly Plate[], x: number, y: number): Plate | null {
  return plates.find((p) => p.wonBy === null && Math.abs(x - p.x) < PLATE_SIZE.w / 2 && Math.abs(y - p.y) < PLATE_SIZE.h / 2) ?? null
}

/** Wurzelfest: offen auf einer freien Platte = bombenfest (unendlich schwer, nicht schubsbar). */
export const isRooted = (b: Body, plates: readonly Plate[]) => b.open && has(b, 'wurzelfest') && plateAt(plates, b.x, b.y) !== null

const inverseMass = (b: Body, plates: readonly Plate[]) => (isRooted(b, plates) ? 0 : 1 / massOf(b))

export function launchSpeed(unit: Unit, power: number): number {
  const top = THROW.maxSpeed + unit.creature.tempo * THROW.speedPerTempo
  return THROW.baseSpeed + Math.min(1, power) * (top - THROW.baseSpeed) + Math.max(0, power - 1) * top * THROW.overdrive
}

export function makeBody(unit: Unit, power: number, angle: number, spin: number, start: Grade = 0): Body {
  const v = launchSpeed(unit, power), from = LAUNCH[unit.side]
  return {
    unit, x: from.x, y: from.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
    spin: spin * (unit.creature.drall / 10) * THROW.spinScale, rot: 0, open: false, landed: 0, start, plopp: 0,
  }
}

export const isMoving = (bodies: readonly Body[]) => bodies.some((b) => b.vx !== 0 || b.vy !== 0)

/** Alle Kugeln sofort anhalten (Notbremse). */
export function halt(bodies: readonly Body[]): void {
  for (const b of bodies) { b.vx = 0; b.vy = 0 }
}

function move(b: Body, plates: readonly Plate[], dt: number, hits?: Hit[], out?: AbilityEvent[]): void {
  if (b.air) b.air = Math.max(0, b.air - dt)
  const speed = Math.hypot(b.vx, b.vy)
  if (speed === 0) return
  if (Math.abs(b.spin) > 0.01 && speed > PHYSICS.spinMinSpeed) {
    // quer zur Laufrichtung schieben = Kurve
    const a = b.spin * PHYSICS.spinCurve, px = -b.vy / speed, py = b.vx / speed
    b.vx += px * a * dt
    b.vy += py * a * dt
  }
  b.spin *= Math.pow(spinDecayOf(b), dt)
  const mu = b.open ? (b.blown ? ABILITY.boee.friction : PHYSICS.friction.open) : plateAt(plates, b.x, b.y) ? PHYSICS.friction.plate : PHYSICS.friction.floor
  const cur = Math.hypot(b.vx, b.vy), next = cur - mu * dt
  if (next <= PHYSICS.stopSpeed) { b.vx = 0; b.vy = 0; b.blown = false } else { b.vx *= next / cur; b.vy *= next / cur }
  b.x += b.vx * dt
  b.y += b.vy * dt
  b.rot += (speed / BALL.closed) * dt
  // runde Bande
  const dx = b.x - ARENA.x, dy = b.y - ARENA.y, d = Math.hypot(dx, dy), limit = ARENA.radius - radiusOf(b)
  if (d <= limit) return
  const nx = dx / d, ny = dy / d
  b.x = ARENA.x + nx * limit
  b.y = ARENA.y + ny * limit
  const vn = b.vx * nx + b.vy * ny
  if (vn <= 0) return
  const bounce = wallBounceOf(b)
  b.vx -= bounce * vn * nx
  b.vy -= bounce * vn * ny
  hits?.push({ x: b.x, y: b.y, force: vn, wall: true })
  if (bounce !== PHYSICS.wallBounce && vn >= ABILITY.flummi.popForce) fireOnce(b, out)
}

function collide(a: Body, b: Body, plates: readonly Plate[], hits?: Hit[], out?: AbilityEvent[]): void {
  if (airborne(a) || airborne(b)) return
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = radiusOf(a) + radiusOf(b)
  if (d === 0 || d >= min) return clearHop(a, b)
  // Hopser: hüpft über die erste Kugel, die es berührt
  if (tryHop(a, b, out) || tryHop(b, a, out)) return
  const ia = inverseMass(a, plates), ib = inverseMass(b, plates)
  if (ia + ib === 0) return
  const nx = dx / d, ny = dy / d, push = (min - d) / (ia + ib)
  a.x -= nx * push * ia; a.y -= ny * push * ia
  b.x += nx * push * ib; b.y += ny * push * ib
  const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
  if (vn >= 0) return
  const j = (-(1 + PHYSICS.restitution) * vn) / (ia + ib)
  a.vx -= j * ia * nx; a.vy -= j * ia * ny
  b.vx += j * ib * nx; b.vy += j * ib * ny
  hits?.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, force: -vn, wall: false })
  for (const [me, other] of [[a, b], [b, a]] as const) {
    if (!me.open && has(me, 'glutrempler') && -vn >= ABILITY.glutrempler.popForce) fireOnce(me, out)
    if (ia * ib === 0 && isRooted(me, plates) && !other.open && -vn >= ABILITY.wurzelfest.popForce) fireOnce(me, out)
  }
}

/** Ein Rechenschritt für alle Kugeln. out sammelt ausgelöste Fähigkeiten (Flummi, Hopser, Glutrempler, Wurzelfest). */
export function step(bodies: Body[], plates: readonly Plate[], dt: number, hits?: Hit[], out?: AbilityEvent[]): void {
  for (const b of bodies) move(b, plates, dt, hits, out)
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) collide(bodies[i], bodies[j], plates, hits, out)
}

/** Notbremse: höchstens so viele Rechenschritte pro Wurf (Spiel und Eule gleich). */
export const maxRollSteps = (dt: number) => Math.round(PHYSICS.maxRollSeconds / dt)

/** Rechnet, bis alles still liegt (Eule, Zielhilfe). onStep z. B. für Vorschau-Punkte. */
export function simulate(bodies: Body[], plates: readonly Plate[], dt = 1 / 60, maxSteps = 900, onStep?: (n: number) => void): void {
  for (let n = 0; n < maxSteps && isMoving(bodies); n++) {
    step(bodies, plates, dt)
    onStep?.(n)
  }
}
