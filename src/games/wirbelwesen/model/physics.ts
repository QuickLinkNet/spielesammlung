import { ARENA, LAUNCH, PLATE_SIZE } from '../config/arena.ts'
import { BALL, PHYSICS, THROW } from '../config/balance.ts'
import { wuchtOf } from './tricks.ts'
import type { Body, Grade, Hit, Plate, Unit } from './types.ts'

/**
 * Mini-Physik der Kugeln: Rollen mit Reibung, Drall-Kurve, runde Bande, Stöße.
 * Rein und deterministisch – gleiche Würfe ergeben auf jedem Gerät dasselbe.
 */

export const radiusOf = (b: Body) => (b.open ? BALL.open : BALL.closed)
/** Offen = schwerer (steht fest) · rollend = Blitzstart-Wucht (1 / 1,3 / 1,6) */
const massOf = (b: Body) => (b.open ? BALL.openMass : wuchtOf(b.start))

/** Freie Platte unter dem Punkt (vergebene Platten sind weg). */
export function plateAt(plates: readonly Plate[], x: number, y: number): Plate | null {
  return plates.find((p) => p.wonBy === null && Math.abs(x - p.x) < PLATE_SIZE.w / 2 && Math.abs(y - p.y) < PLATE_SIZE.h / 2) ?? null
}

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

function move(b: Body, plates: readonly Plate[], dt: number, hits?: Hit[]): void {
  const speed = Math.hypot(b.vx, b.vy)
  if (speed === 0) return
  if (Math.abs(b.spin) > 0.01 && speed > PHYSICS.spinMinSpeed) {
    // quer zur Laufrichtung schieben = Kurve
    const a = b.spin * PHYSICS.spinCurve, px = -b.vy / speed, py = b.vx / speed
    b.vx += px * a * dt
    b.vy += py * a * dt
  }
  b.spin *= Math.pow(PHYSICS.spinDecay, dt)
  const mu = b.open ? PHYSICS.friction.open : plateAt(plates, b.x, b.y) ? PHYSICS.friction.plate : PHYSICS.friction.floor
  const cur = Math.hypot(b.vx, b.vy), next = cur - mu * dt
  if (next <= PHYSICS.stopSpeed) { b.vx = 0; b.vy = 0 } else { b.vx *= next / cur; b.vy *= next / cur }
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
  b.vx -= PHYSICS.wallBounce * vn * nx
  b.vy -= PHYSICS.wallBounce * vn * ny
  hits?.push({ x: b.x, y: b.y, force: vn, wall: true })
}

function collide(a: Body, b: Body, hits?: Hit[]): void {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = radiusOf(a) + radiusOf(b)
  if (d === 0 || d >= min) return
  const nx = dx / d, ny = dy / d, ma = massOf(a), mb = massOf(b), push = (min - d) / (ma + mb)
  a.x -= nx * push * mb; a.y -= ny * push * mb
  b.x += nx * push * ma; b.y += ny * push * ma
  const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
  if (vn >= 0) return
  const j = (-(1 + PHYSICS.restitution) * vn) / (1 / ma + 1 / mb)
  a.vx -= (j / ma) * nx; a.vy -= (j / ma) * ny
  b.vx += (j / mb) * nx; b.vy += (j / mb) * ny
  hits?.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, force: -vn, wall: false })
}

/** Ein Rechenschritt für alle Kugeln. */
export function step(bodies: Body[], plates: readonly Plate[], dt: number, hits?: Hit[]): void {
  for (const b of bodies) move(b, plates, dt, hits)
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) collide(bodies[i], bodies[j], hits)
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
