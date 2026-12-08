import type { Lesson, Step, StepContext, TutorialEvent } from './types.ts'

/** Nach so vielen Fehlversuchen kommt ein Tipp … */
export const TIP_AFTER_FAILS = 2
/** … oder nach so langer Pause (ms). */
export const TIP_AFTER_IDLE = 8000

/** Was der Runner meldet: neuer Schritt (vorlesen!), Tipp (vorlesen!), Lektion geschafft. */
export type RunnerSignal =
  | { type: 'step'; index: number; step: Step }
  | { type: 'tip'; index: number; text: string }
  | { type: 'done' }

/**
 * Ablauf einer Lektion als State-Machine – ohne Uhr, ohne Grafik (Node-Tests mit Fake-Ereignissen).
 * Weiter geht es NUR, wenn `bis` für ein echtes Ereignis wahr wird. Nie Scheitern:
 * nach TIP_AFTER_FAILS Fehlversuchen oder TIP_AFTER_IDLE ms Pause gibt es einen freundlichen Tipp.
 * Die Zeit kommt von außen (handle/tick bekommen `now`), so ist alles testbar.
 */
export class TutorialRunner {
  index = 0
  fails = 0
  done = false
  /** Tipp des aktuellen Schritts wird gerade gezeigt */
  tipShown = false
  /** weitester erreichter Schritt – Fehlversuche zählen erst neu, wenn es wirklich vorangeht */
  private furthest = 0
  /** erst nach begin() gibt es Pausen-Tipps (nicht schon während der Begrüßung) */
  private started = false
  private lastActivity: number
  private readonly listeners = new Set<(s: RunnerSignal) => void>()
  readonly lesson: Lesson

  constructor(lesson: Lesson, now = 0) {
    if (lesson.schritte.length === 0) throw new Error(`Lektion ${lesson.id} hat keine Schritte`)
    this.lesson = lesson
    this.lastActivity = now
  }

  get step(): Step {
    return this.lesson.schritte[this.index]
  }

  /** Anteil geschaffter Schritte (0 … 1) für die Fortschritts-Punkte */
  get progress(): number {
    return this.done ? 1 : this.index / this.lesson.schritte.length
  }

  on(fn: (s: RunnerSignal) => void): () => void {
    this.listeners.add(fn)
    return () => { this.listeners.delete(fn) }
  }

  /** Ersten Schritt ansagen (nach dem Intro). */
  begin(now = 0): void {
    this.started = true
    this.lastActivity = now
    this.emit({ type: 'step', index: this.index, step: this.step })
  }

  /** Ein echtes Ereignis aus Partie oder Team-Wahl. Gibt zurück, ob es weiterging. */
  handle(e: TutorialEvent, ctx: StepContext, now = 0): boolean {
    if (this.done) return false
    this.lastActivity = now
    const step = this.step
    if (step.bis(e, ctx)) {
      this.goTo(this.index + 1)
      return true
    }
    if (step.zurueck?.(e, ctx)) {
      if (this.index === 0) this.fail()
      else {
        this.fails++
        this.goTo(this.index - 1, true)
      }
      return false
    }
    if (step.fehler?.(e, ctx)) this.fail()
    return false
  }

  /** Regelmäßig aufrufen (z. B. jede Sekunde): lange Pause → Tipp (einmal pro Pause). */
  tick(now: number): void {
    if (!this.started || this.done || this.tipShown) return
    if (now - this.lastActivity >= TIP_AFTER_IDLE) this.showTip()
  }

  /** Fingertipp aufs Feld o. Ä. ohne Spiel-Ereignis: zählt als „aktiv“, kein Tipp wegen Pause. */
  touch(now: number): void {
    this.lastActivity = now
  }

  private fail(): void {
    this.fails++
    if (this.fails >= TIP_AFTER_FAILS) this.showTip()
  }

  private showTip(): void {
    this.tipShown = true
    this.emit({ type: 'tip', index: this.index, text: this.step.tipp })
  }

  /** back: beim Zurückgehen (und erneuten Vorgehen) bleibt der Zähler – der Tipp kommt trotzdem nach 2 Versuchen */
  private goTo(index: number, back = false): void {
    if (!back && index > this.furthest) {
      this.fails = 0
      this.furthest = index
    }
    this.tipShown = false
    if (index >= this.lesson.schritte.length) {
      this.done = true
      this.emit({ type: 'done' })
      return
    }
    this.index = index
    this.emit({ type: 'step', index, step: this.step })
    if (back && this.fails >= TIP_AFTER_FAILS) this.showTip()
  }

  private emit(s: RunnerSignal): void {
    this.listeners.forEach((fn) => fn(s))
  }
}
