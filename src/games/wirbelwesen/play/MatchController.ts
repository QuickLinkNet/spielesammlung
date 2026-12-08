import { OWL, PHYSICS, SHOW, THROW, TIMING } from '../config/balance'
import type { OwlLevel } from '../config/balance'
import type { TrickLevel } from '../config/tricks'
import { advanceBattle, canThrow, newMatch, plopp, select, settle, throwBall } from '../model/match'
import { planOwlThrow } from '../model/owl'
import { halt, isMoving, maxRollSteps, step } from '../model/physics'
import { freshSeed, seeded } from '../model/seed'
import type { Rng } from '../model/seed'
import { isClose } from '../model/slowmo'
import { owlPloppTap, owlStartHold, ploppDeadline, ploppGrade, spinAt, startGrade, startRing } from '../model/tricks'
import type { Aim, Grade, Hit, MatchEvent, MatchState, Side, ThrowInput } from '../model/types'
import type { ArenaDriver, DriverEvent, TrickView } from './driver'

export type { ArenaDriver } from './driver'

const ME: Side = 0
const H = 1 / PHYSICS.stepsPerSecond
const MAX_STEPS = maxRollSteps(H)

/**
 * Hält eine Partie am Laufen: Physik im festen Takt, Ringe und Pausen zwischen den Schritten, die Eule.
 * Die Zeit misst nur dieses Gerät (performance.now) – in die Partie gehen nur die Güten (0/1/2).
 * React liest per subscribe/version, die Szene per tick() und on().
 */
export class MatchController implements ArenaDriver {
  readonly state: MatchState
  aim: Aim | null = null
  trick: TrickView | null = null
  private version = 0
  private acc = 0
  /** Rechenschritte des laufenden Wurfs (für die Notbremse) */
  private rollSteps = 0
  private running = false
  private flashes = 0
  private slow: number | null = null
  private slowUsed = false
  /** gewürfelte Plopp-Güte der Eule für ihren laufenden Wurf */
  private owlPlopp: Grade = 0
  private ploppTimer: number | undefined
  private readonly owl: OwlLevel
  private readonly rng: Rng
  private readonly reduced: boolean
  private readonly views = new Set<() => void>()
  private readonly listeners = new Set<(e: DriverEvent) => void>()
  private readonly timers = new Set<number>()

  constructor(starter: Side, owl: OwlLevel, mode: TrickLevel = 'leicht', seed = freshSeed()) {
    this.owl = owl
    this.rng = seeded(seed)
    this.state = newMatch(starter, [mode, OWL[owl].mode])
    this.reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  get slowmo(): number {
    return this.slow === null ? 0 : 1
  }

  /** Läuft los (auch erneut nach stop – z. B. React-StrictMode, App wieder sichtbar): plant den nächsten Schritt. */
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

  on(fn: (e: DriverEvent) => void): () => void {
    this.listeners.add(fn)
    return () => { this.listeners.delete(fn) }
  }

  select(slot: number): void {
    if (this.state.turn === ME && this.state.phase === 'aim' && select(this.state, ME, slot)) this.bump()
  }

  canAim(): boolean {
    return this.state.turn === ME && canThrow(this.state) && !this.aim?.byOwl
  }

  canTap(): boolean {
    return this.state.phase === 'plopp' && this.state.turn === ME && this.trick?.kind === 'plopp'
  }

  spinNow(): number {
    return spinAt(performance.now() / 1000, this.state.modes[ME])
  }

  /** Finger aufs Feld: Drall rastet ein, der Spann-Ring beginnt. */
  grab(): void {
    if (!this.canAim() || this.aim) return
    this.aim = { power: 0, angle: -Math.PI / 2, spin: this.spinNow(), byOwl: false }
    this.beginStartRing(ME)
    this.bump()
  }

  aimAt(power: number, angle: number): void {
    if (this.canAim() && this.aim) this.aim = { ...this.aim, power: Math.min(THROW.maxPower, Math.max(0, power)), angle }
  }

  cancelAim(): void {
    if (this.aim?.byOwl) return
    this.aim = null
    this.trick = null
    this.bump()
  }

  /** Finger hoch: werfen – nah am Blitz des Spann-Rings gibt es einen Blitzstart. */
  release(): void {
    const aim = this.aim, trick = this.trick
    if (aim?.byOwl) return
    this.aim = null
    this.trick = null
    if (!aim || !this.canAim() || aim.power < THROW.minPower) return this.bump()
    const start = trick?.kind === 'start' ? startGrade(performance.now() - trick.since, trick.level) : 0
    this.throw({ slot: this.state.selected[ME], power: aim.power, angle: aim.angle, spin: aim.spin, start })
  }

  /** Tipp im Plopp-Ring: Güte nach Abstand zum Berühren. */
  ploppTap(): void {
    const trick = this.trick
    if (!this.canTap() || trick?.kind !== 'plopp') return
    this.finishPlopp(ploppGrade(performance.now() - trick.since, trick.level))
  }

  /** Pro Bild aufrufen: rechnet die Physik in festen Schritten (gleich auf allen Geräten), Zeitlupe dehnt nur die Uhr. */
  tick(dt: number): Hit[] {
    this.watchFlash()
    const hits: Hit[] = []
    const s = this.state
    if (s.phase !== 'roll') return hits
    this.acc = Math.min(this.acc + dt * this.slowFactor(), 0.25)
    while (this.acc >= H && this.rollSteps < MAX_STEPS && isMoving(s.bodies)) {
      step(s.bodies, s.plates, H, hits)
      this.acc -= H
      this.rollSteps++
    }
    if (this.rollSteps >= MAX_STEPS) halt(s.bodies)
    if (!isMoving(s.bodies)) {
      this.acc = 0
      this.rollSteps = 0
      this.slow = null
      s.phase = 'settle'
      this.run(settle(s))
    }
    return hits
  }

  private beginStartRing(side: Side): void {
    this.trick = { kind: 'start', side, since: performance.now(), level: this.state.modes[side] }
    this.flashes = 0
    this.emit({ type: 'grab', side })
  }

  /** Spann-Ring blitzt (für den Takt-Ton). */
  private watchFlash(): void {
    if (this.trick?.kind !== 'start') return
    const { flashes } = startRing(performance.now() - this.trick.since, this.trick.level)
    if (flashes <= this.flashes) return
    this.flashes = flashes
    this.emit({ type: 'flash', side: this.trick.side })
  }

  /** Zeitlupe: einmal pro Wurf, wenn es knapp wird, höchstens SHOW.slowmoMaxMs. */
  private slowFactor(): number {
    const now = performance.now()
    if (this.slow !== null && now - this.slow > SHOW.slowmoMaxMs) this.slow = null
    if (this.slow === null && !this.slowUsed && isClose(this.state)) {
      this.slow = now
      this.slowUsed = true
      this.emit({ type: 'slowmo' })
    }
    return this.slow === null ? 1 : this.reduced ? SHOW.slowmoReduced : SHOW.slowmo
  }

  private throw(t: ThrowInput): void {
    this.aim = null
    this.trick = null
    this.slow = null
    this.slowUsed = false
    this.run(throwBall(this.state, t))
  }

  private run(events: MatchEvent[]): void {
    events.forEach((e) => this.emit(e))
    this.bump()
    this.followUp()
  }

  private emit(e: DriverEvent): void {
    this.listeners.forEach((fn) => fn(e))
  }

  /** Was als Nächstes von selbst passiert: Plopp-Ring, Kampf weiterzeigen oder die Eule ist dran. */
  private followUp(): void {
    const s = this.state
    if (s.phase === 'plopp') {
      this.beginPloppRing()
    } else if (s.phase === 'battle' && s.battle) {
      this.later(TIMING.battleSteps[s.battle.step], () => this.run(advanceBattle(s)))
    } else if (s.phase === 'aim' && s.turn !== ME) {
      this.later(TIMING.owlThink, () => this.owlTurn())
    }
  }

  /** Kugel liegt auf einer Platte: Ring läuft. Ohne Tipp ploppt es nach dem Gut-Fenster normal; die Eule tippt nach Würfel. */
  private beginPloppRing(): void {
    const s = this.state, side = s.turn, level = s.modes[side]
    if (!this.running || !s.thrown) return
    window.clearTimeout(this.ploppTimer)
    this.trick = { kind: 'plopp', side, since: performance.now(), level, body: s.thrown }
    this.emit({ type: 'ring', side })
    if (side === ME) {
      this.ploppTimer = this.later(ploppDeadline(level), () => this.finishPlopp(0))
    } else {
      const grade = this.owlPlopp, tap = owlPloppTap(grade, level, this.rng)
      this.ploppTimer = this.later(tap ?? ploppDeadline(level), () => this.finishPlopp(grade))
    }
    this.bump()
  }

  private finishPlopp(grade: Grade): void {
    if (this.state.phase !== 'plopp') return
    window.clearTimeout(this.ploppTimer)
    if (this.ploppTimer !== undefined) this.timers.delete(this.ploppTimer)
    this.ploppTimer = undefined
    this.trick = null
    this.run(plopp(this.state, grade))
  }

  /** Eule: Güte würfeln, Wurf planen, sichtbar zielen (Drall fest, Spann-Ring), beim passenden Moment loslassen. */
  private owlTurn(): void {
    const s = this.state
    if (s.phase !== 'aim' || s.turn === ME) return
    const side = s.turn
    const plan = planOwlThrow(s, this.owl, this.rng, side)
    s.selected[side] = plan.slot
    this.owlPlopp = plan.plopp
    this.aim = { power: plan.power, angle: plan.angle, spin: plan.spin, byOwl: true }
    this.beginStartRing(side)
    this.bump()
    this.later(owlStartHold(plan.start, s.modes[side], this.rng, TIMING.owlAim), () => this.throw(plan))
  }

  private later(ms: number, fn: () => void): number {
    const id = window.setTimeout(() => {
      this.timers.delete(id)
      if (this.running) fn()
    }, ms)
    this.timers.add(id)
    return id
  }

  private bump(): void {
    this.version++
    this.views.forEach((fn) => fn())
  }
}
