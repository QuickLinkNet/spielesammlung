import { PHYSICS, THROW, TIMING } from '../config/balance'
import type { OwlLevel } from '../config/balance'
import { advanceBattle, canThrow, newMatch, select, settle, throwBall } from '../model/match'
import { planOwlThrow } from '../model/owl'
import { halt, isMoving, step } from '../model/physics'
import type { Aim, Hit, MatchEvent, MatchState, Side, Throw } from '../model/types'

/** Was die 3D-Arena von einer Partie braucht – allein gegen die Eule heute, später auch online. */
export interface ArenaDriver {
  readonly state: MatchState
  readonly aim: Aim | null
  canAim(): boolean
  aimAt(power: number, angle: number): void
  cancelAim(): void
  release(spin: number): void
  tick(dt: number): Hit[]
  on(fn: (e: MatchEvent) => void): () => void
}

const ME: Side = 0

/**
 * Hält eine Partie am Laufen: Physik im festen Takt, Pausen zwischen den Schritten, die Eule.
 * React liest per subscribe/version, die Szene per tick() und on().
 */
export class MatchController implements ArenaDriver {
  readonly state: MatchState
  aim: Aim | null = null
  private version = 0
  private acc = 0
  /** Rechenschritte des laufenden Wurfs (für die Notbremse) */
  private rollSteps = 0
  private running = false
  private readonly owl: OwlLevel
  private readonly views = new Set<() => void>()
  private readonly listeners = new Set<(e: MatchEvent) => void>()
  private readonly timers = new Set<number>()

  constructor(starter: Side, owl: OwlLevel) {
    this.owl = owl
    this.state = newMatch(starter)
  }

  /** Läuft los (auch erneut nach stop – z. B. React-StrictMode): plant den nächsten Schritt. */
  start(): void {
    if (this.running) return
    this.running = true
    this.followUp()
  }

  /** Hält alle geplanten Schritte an. */
  stop(): void {
    this.running = false
    this.timers.forEach((t) => window.clearTimeout(t))
    this.timers.clear()
  }

  subscribe = (fn: () => void) => {
    this.views.add(fn)
    return () => { this.views.delete(fn) }
  }

  getVersion = () => this.version

  on(fn: (e: MatchEvent) => void): () => void {
    this.listeners.add(fn)
    return () => { this.listeners.delete(fn) }
  }

  select(slot: number): void {
    if (this.state.turn === ME && this.state.phase === 'aim' && select(this.state, ME, slot)) this.bump()
  }

  canAim(): boolean {
    return this.state.turn === ME && canThrow(this.state) && !this.aim?.byOwl
  }

  aimAt(power: number, angle: number): void {
    if (this.canAim()) this.aim = { power: Math.min(THROW.maxPower, Math.max(0, power)), angle, byOwl: false }
  }

  cancelAim(): void {
    if (!this.aim?.byOwl) this.aim = null
  }

  release(spin: number): void {
    const aim = this.aim
    this.aim = null
    if (!aim || aim.byOwl || !this.canAim() || aim.power < THROW.minPower) return
    this.throw({ slot: this.state.selected[ME], power: aim.power, angle: aim.angle, spin })
  }

  /** Pro Bild aufrufen: rechnet die Physik in festen Schritten (gleich auf allen Geräten). */
  tick(dt: number): Hit[] {
    const hits: Hit[] = []
    if (this.state.phase !== 'roll') return hits
    const h = 1 / PHYSICS.stepsPerSecond
    this.acc = Math.min(this.acc + dt, 0.25)
    while (this.acc >= h) {
      step(this.state.bodies, this.state.plates, h, hits)
      this.acc -= h
      this.rollSteps++
    }
    if (this.rollSteps >= PHYSICS.maxRollSeconds * PHYSICS.stepsPerSecond) halt(this.state.bodies)
    if (!isMoving(this.state.bodies)) {
      this.state.phase = 'settle'
      this.acc = 0
      this.rollSteps = 0
      this.followUp()
    }
    return hits
  }

  private throw(t: Throw): void {
    this.aim = null
    this.run(throwBall(this.state, t))
  }

  private run(events: MatchEvent[]): void {
    events.forEach((e) => this.listeners.forEach((fn) => fn(e)))
    this.bump()
    this.followUp()
  }

  /** Was als Nächstes von selbst passiert: aufploppen, Kampf weiterzeigen oder die Eule ist dran. */
  private followUp(): void {
    const s = this.state
    if (s.phase === 'settle') {
      this.later(TIMING.settle, () => this.run(settle(s)))
    } else if (s.phase === 'battle' && s.battle) {
      this.later(TIMING.battleSteps[s.battle.step], () => this.run(advanceBattle(s)))
    } else if (s.phase === 'aim' && s.turn !== ME) {
      this.later(TIMING.owlThink, () => this.owlTurn())
    }
  }

  private owlTurn(): void {
    const s = this.state
    if (s.phase !== 'aim' || s.turn === ME) return
    const plan = planOwlThrow(s, this.owl)
    s.selected[s.turn] = plan.slot
    this.aim = { power: plan.power, angle: plan.angle, byOwl: true }
    this.bump()
    this.later(TIMING.owlAim, () => this.throw(plan))
  }

  private later(ms: number, fn: () => void): void {
    const id = window.setTimeout(() => {
      this.timers.delete(id)
      if (this.running) fn()
    }, ms)
    this.timers.add(id)
  }

  private bump(): void {
    this.version++
    this.views.forEach((fn) => fn())
  }
}
