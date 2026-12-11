import { LAUNCH } from '../config/arena'
import { OWL, PHYSICS, SHOW, THROW, TIMING } from '../config/balance'
import type { OwlLevel } from '../config/balance'
import { DEFAULT_TEAMS } from '../config/creatures'
import type { TrickLevel } from '../config/tricks'
import { abilityEvent } from '../model/abilities'
import { advanceBattle, canThrow, newMatch, nextTurn, plopp, select, setSpin, settle, throwBall } from '../model/match'
import { finalePlates } from '../model/finale'
import { planMiss, planOwlThrow } from '../model/owl'
import { halt, isMoving, maxRollSteps, step } from '../model/physics'
import { freshSeed, seeded } from '../model/seed'
import type { Rng } from '../model/seed'
import { isClose } from '../model/slowmo'
import type { Team } from '../model/teams'
import { nearestStep, owlPloppTap, owlStartHold, ploppDeadline, ploppGrade, spinOf, startGrade, startRing } from '../model/tricks'
import type { AbilityEvent, Aim, Grade, Hit, MatchEvent, MatchState, OverReason, Plate, Rules, Side, ThrowInput } from '../model/types'
import type { ArenaDriver, DriverEvent, TrickView } from './driver'

export type { ArenaDriver } from './driver'

const ME: Side = 0
const H = 1 / PHYSICS.stepsPerSecond
const MAX_STEPS = maxRollSteps(H)
/** Übungswiese: die Eule wirft nicht, ihr Zug geht nach dieser Pause gleich zurück an dich */
const PASSIVE_PASS_MS = 450

export interface MatchOptions {
  /** Eule bleibt passiv (Tutorial): kein eigener Wurf, der Zug kommt sofort zurück */
  passive?: boolean
  /** passive Eule wirft sichtbar daneben statt nur weiterzugeben (rempelt nichts an) */
  misses?: boolean
  /** Regeln (Standard: Wurf-Zähler an → Schlussgong + Boccia-Finale) */
  rules?: Rules
  /** Hilfen (Orakel, Tipp, Ziel) zeigen – Standard an; frühe Übungs-Lektionen schalten sie aus */
  hints?: boolean
}

/**
 * Hält eine Partie am Laufen: Physik im festen Takt, Ringe und Pausen zwischen den Schritten, die Eule.
 * Die Zeit misst nur dieses Gerät (performance.now) – in die Partie gehen nur die Güten (0/1/2).
 * React liest per subscribe/version, die Szene per tick() und on().
 */
export class MatchController implements ArenaDriver {
  readonly state: MatchState
  aim: Aim | null = null
  trick: TrickView | null = null
  readonly hints: boolean
  private version = 0
  private acc = 0
  /** Rechenschritte des laufenden Wurfs (für die Notbremse) */
  private rollSteps = 0
  protected running = false
  private flashes = 0
  private slow: number | null = null
  private slowUsed = false
  /** gewürfelte Plopp-Güte der Eule für ihren laufenden Wurf */
  protected owlPlopp: Grade = 0
  /** Seite, deren Wurf gerade läuft (bis wieder alles ruht) */
  protected thrower: Side | null = null
  /** Finger war beim Ziehen schon außerhalb der Ablage-Zone (erst dann zeigt sie sich) */
  private armed = false
  /** Drall-Stufe, die die Eule gerade vor ihrem Wurf zeigt (null = keine) */
  rivalSpin: number | null = null
  /** Zielstrahl schon in diesem Zug gemeldet (Zahl der Würfe bis dahin) */
  private beamTurn = -1
  private ploppTimer: number | undefined
  private readonly owl: OwlLevel
  private readonly passive: boolean
  private readonly misses: boolean
  private readonly rng: Rng
  private readonly reduced: boolean
  private readonly views = new Set<() => void>()
  private readonly listeners = new Set<(e: DriverEvent) => void>()
  private readonly timers = new Set<number>()
  /** Boccia-Finale läuft (nach dem Schlussgong): Stand, noch auszuzählende Platten (null = noch nicht begonnen), Timer geplant? */
  private finale: { winner: Side; reason: OverReason; total: [number, number]; queue: { plate: Plate; side: Side }[] | null;
    busy: boolean; done: boolean } | null = null

  constructor(starter: Side, owl: OwlLevel, mode: TrickLevel = 'leicht', teams: readonly [Team, Team] = DEFAULT_TEAMS, seed = freshSeed(),
    options: MatchOptions = {}) {
    this.owl = owl
    this.passive = options.passive ?? false
    this.misses = options.misses ?? false
    this.hints = options.hints ?? true
    this.rng = seeded(seed)
    this.state = newMatch(starter, [mode, OWL[owl].mode], teams, options.rules)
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

  /**
   * Hält alle geplanten Schritte an. Ein angefangener Gegner-/Eulenwurf (Drall zeigen, Zielen) wird verworfen:
   * sein Timer zum Loslassen ist weg – nach start() plant die Eule neu bzw. zeigt online die Wiederholung von vorn.
   */
  stop(): void {
    this.running = false
    this.timers.forEach((t) => window.clearTimeout(t))
    this.timers.clear()
    // Auszählen geht nach start() an derselben Stelle weiter
    if (this.finale) this.finale.busy = false
    const s = this.state
    if (s.phase === 'aim' && s.turn !== ME && (this.aim?.byOwl || this.rivalSpin !== null)) {
      this.aim = null
      this.trick = null
      this.rivalSpin = null
      this.bump()
    }
  }

  /** Neue Partie im selben Steuerer (Übungswiese: nach verlorenem Finale alles neu aufstellen). */
  reset(next: MatchState): void {
    this.stop()
    Object.assign(this.state, next)
    this.aim = null
    this.trick = null
    this.thrower = null
    this.rivalSpin = null
    this.finale = null
    this.bump()
    this.start()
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
    if (this.state.turn !== ME || this.state.phase !== 'aim' || !select(this.state, ME, slot)) return
    this.emit({ type: 'select', side: ME, slot, id: this.state.units[ME][slot].creature.id })
    this.bump()
  }

  canAim(): boolean {
    return this.state.turn === ME && canThrow(this.state) && !this.aim?.byOwl
  }

  canTap(): boolean {
    return this.state.phase === 'plopp' && this.state.turn === ME && this.trick?.kind === 'plopp'
  }

  canSpin(): boolean {
    return this.state.turn === ME && canThrow(this.state) && this.aim === null
  }

  /** Drall-Rad: Stufe wählen (bleibt für die Partie gemerkt). Beim Ziehen und Werfen gesperrt. */
  setSpin(step: number): void {
    if (!this.canSpin()) return
    const k = setSpin(this.state, ME, step)
    this.emit({ type: 'spinSet', side: ME, step: k, spin: spinOf(k) })
    this.bump()
  }

  /** Finger aufs Feld: Wesen greifen (Drall der gewählten Stufe), der Spann-Ring beginnt. */
  grab(): void {
    if (!this.canAim() || this.aim) return
    this.armed = false
    this.aim = { power: 0, angle: -Math.PI / 2, spin: spinOf(this.state.spinSteps[ME]), byOwl: false, back: false }
    this.beginStartRing(ME)
    // Zielstrahl: die ganze Bahn wird gezeigt – einmal pro Zug melden
    const unit = this.state.units[ME][this.state.selected[ME]]
    if (unit?.creature.ability === 'zielstrahl' && this.beamTurn !== this.state.throws.length) {
      this.beamTurn = this.state.throws.length
      this.emit(abilityEvent(unit, LAUNCH[ME].x, LAUNCH[ME].y - 40))
    }
    this.bump()
  }

  /** Ziehen: Stärke + Richtung. Zurück in der Ablage-Zone (nachdem der Finger draußen war) = back. */
  aimAt(power: number, angle: number): void {
    if (!this.canAim() || !this.aim) return
    const p = Math.min(THROW.maxPower, Math.max(0, power))
    this.armed ||= p > THROW.putBack
    this.aim = { ...this.aim, power: p, angle, back: this.armed && p <= THROW.putBack }
  }

  cancelAim(): void {
    if (this.aim?.byOwl) return
    this.aim = null
    this.trick = null
    this.bump()
  }

  /**
   * Finger hoch: werfen – nah am Blitz des Spann-Rings gibt es einen Blitzstart.
   * In der Ablage-Zone: Wesen zurücklegen (kein Wurf, Zug bleibt, Spann-Ring beginnt beim nächsten Greifen neu).
   */
  release(): void {
    const aim = this.aim, trick = this.trick
    if (aim?.byOwl) return
    this.aim = null
    this.trick = null
    if (!aim || !this.canAim()) return this.bump()
    if (aim.power <= THROW.putBack) {
      this.emit({ type: 'putBack', side: ME, pulled: this.armed })
      return this.bump()
    }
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
    const fired: AbilityEvent[] = []
    while (this.acc >= H && this.rollSteps < MAX_STEPS && isMoving(s.bodies)) {
      step(s.bodies, s.plates, H, hits, fired)
      this.acc -= H
      this.rollSteps++
    }
    fired.forEach((e) => this.emit(e))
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

  protected beginStartRing(side: Side): void {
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

  protected throw(t: ThrowInput): void {
    this.thrower = this.state.turn
    this.aim = null
    this.trick = null
    this.rivalSpin = null
    this.slow = null
    this.slowUsed = false
    this.run(throwBall(this.state, t))
  }

  protected run(events: MatchEvent[]): void {
    events.forEach((e) => this.emit(e))
    const side = this.thrower, s = this.state
    if (side !== null && (s.phase === 'aim' || s.phase === 'over')) {
      this.thrower = null
      this.throwDone(side)
    }
    this.bump()
    this.followUp()
  }

  /** Ein Wurf ist ganz vorbei (alles ruht, Kämpfe entschieden, nächster Zug steht fest) – fürs Online-Duell. */
  protected throwDone(_side: Side): void {}

  /** Der Gegner ist dran (Phase aim): hier wirft die Eule, online wartet das Gerät auf den Wurf vom Server. */
  protected rivalTurn(): void {
    this.later(TIMING.owlThink, () => this.owlTurn())
  }

  protected emit(e: DriverEvent): void {
    this.listeners.forEach((fn) => fn(e))
    if (e.type === 'over' && e.reason.kind === 'gong' && !this.finale) {
      this.finale = { winner: e.winner, reason: e.reason, total: [this.state.score[0], this.state.score[1]], queue: null, busy: false, done: false }
    }
  }

  /**
   * Boccia-Finale als Show: Gong klingt aus → jede zählende Platte nacheinander (Ereignis count) → finaleDone (Siegerbildschirm).
   * Die Platten werden erst nach dem Gong bestimmt (online kann bis dahin noch der gesendete Endstand übernommen sein).
   */
  private finaleStep(): void {
    const f = this.finale
    if (!f || f.busy || f.done) return
    f.busy = true
    const { gong, step, end } = TIMING.finale
    this.later(f.queue === null ? gong : f.queue.length ? step : end, () => {
      f.busy = false
      if (f.queue === null) f.queue = finalePlates(this.state)
      const next = f.queue.shift()
      if (next) {
        f.total[next.side]++
        this.emit({ type: 'count', plate: next.plate, side: next.side, total: [f.total[0], f.total[1]] })
      } else {
        f.done = true
        this.emit({ type: 'finaleDone', winner: f.winner, reason: f.reason })
      }
      this.bump()
      this.finaleStep()
    })
  }

  /** Was als Nächstes von selbst passiert: Plopp-Ring, Kampf weiterzeigen oder die Eule ist dran. */
  protected followUp(): void {
    const s = this.state
    if (s.phase === 'over') {
      this.finaleStep()
    } else if (s.phase === 'plopp') {
      this.beginPloppRing()
    } else if (s.phase === 'battle' && s.battle) {
      this.later(TIMING.battleSteps[s.battle.step], () => this.run(advanceBattle(s)))
    } else if (s.phase === 'aim' && s.turn !== ME && this.passive && this.misses) {
      this.later(TIMING.owlThink, () => this.owlMiss())
    } else if (s.phase === 'aim' && s.turn !== ME && this.passive) {
      this.later(PASSIVE_PASS_MS, () => { if (s.phase === 'aim' && s.turn !== ME) this.run(nextTurn(s)) })
    } else if (s.phase === 'aim' && s.turn !== ME) {
      this.rivalTurn()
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

  /**
   * Eule: Güte würfeln, Wurf planen, ihre Drall-Stufe zeigen (TIMING.owlSpin vor dem Greifen),
   * dann sichtbar zielen (Spann-Ring) und beim passenden Moment loslassen.
   */
  private owlTurn(): void {
    const s = this.state
    if (s.phase !== 'aim' || s.turn === ME) return
    const plan = planOwlThrow(s, this.owl, this.rng, s.turn)
    this.showRivalThrow(plan, nearestStep(plan.spin))
  }

  /**
   * Gegnerwurf sichtbar ausführen (Eule oder Wiederholung eines Online-Wurfs): Drall-Stufe zeigen, zielen,
   * Spann-Ring, beim passenden Moment loslassen; der Plopp kommt mit t.plopp.
   */
  protected showRivalThrow(t: ThrowInput, spinStep: number): void {
    const s = this.state
    const side = s.turn
    s.selected[side] = t.slot
    this.owlPlopp = t.plopp ?? 0
    const step = setSpin(s, side, spinStep)
    this.rivalSpin = step
    this.emit({ type: 'spinSet', side, step, spin: spinOf(step) })
    this.bump()
    this.later(TIMING.owlSpin, () => {
      if (s.phase !== 'aim' || s.turn !== side) return
      this.aim = { power: t.power, angle: t.angle, spin: spinOf(step), byOwl: true, back: false }
      this.beginStartRing(side)
      this.bump()
      this.later(owlStartHold(t.start ?? 0, s.modes[side], this.rng, TIMING.owlAim), () => this.throw({ ...t, spin: spinOf(step) }))
    })
  }

  /** Übungs-Eule wirft sichtbar daneben (rempelt nichts an) – findet sie keinen solchen Wurf, gibt sie einfach weiter. */
  private owlMiss(): void {
    const s = this.state
    if (s.phase !== 'aim' || s.turn === ME) return
    const side = s.turn, plan = planMiss(s, side)
    if (!plan) return this.run(nextTurn(s))
    s.selected[side] = plan.slot
    this.aim = { power: plan.power, angle: plan.angle, spin: 0, byOwl: true, back: false }
    this.beginStartRing(side)
    this.bump()
    this.later(TIMING.owlAim, () => this.throw(plan))
  }

  protected later(ms: number, fn: () => void): number {
    const id = window.setTimeout(() => {
      this.timers.delete(id)
      if (this.running) fn()
    }, ms)
    this.timers.add(id)
    return id
  }

  protected bump(): void {
    this.version++
    this.views.forEach((fn) => fn())
  }
}
