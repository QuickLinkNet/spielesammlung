import { LAUNCH } from '../config/arena'
import { BALL, THROW } from '../config/balance'
import { SPIN_SHOW_TURNS, TRICKS } from '../config/tricks'
import { hand } from '../model/match'
import { makeBody, step } from '../model/physics'
import { previewSeconds, spinOf, startOffset, startRing } from '../model/tricks'
import type { Unit } from '../model/types'
import type { ArenaDriver } from '../play/driver'
import { BallMesh } from './ball'
import { place } from './coords'
import { backArrow, groundArc, groundRing, project, projectPoint } from './rings'
import type { Point, Size } from './rings'
import type { ArenaStage } from './stage'

const PULL = 55 // wie weit die Kugel im Gummiband zurückgezogen aussieht (cm bei 100 %)
const DT = 1 / 60 // Vorschau gröber gerechnet als das Spiel – reicht fürs Auge
/** ganze Bahn: höchstens so viele Schritte (≈ 12 s) */
const FULL = 700
const TAU = Math.PI * 2
const GREY = '#a7a3c9'
const SPIN_COLOR = '#7fe3ff'

/**
 * Zielen: Kugel im Gummiband mit Spann-Ring, Bahn-Punkte mit Drall-Kurve, Stärke in %.
 * Die Kugel dreht sich nach der Drall-Stufe (Richtung + Tempo, Bogen-Pfeile drumherum).
 * Ablage-Zone: Finger zurück am Startpunkt → Linie grau, ↩, Wesen leuchtet (Leicht: zarter Kreis zeigt die Zone).
 * Leicht = ganze Bahn + Zielkreis · Normal = nur die erste Sekunde, kein Zielkreis.
 */
export class AimLayer {
  private ball: BallMesh | null = null
  private ballUnit: Unit | null = null
  private readonly stage: ArenaStage
  private readonly colors: [string, string]
  /** Drehung der Kugel um die Hochachse (rad) und Zeit des letzten Bildes */
  private yaw = 0
  private last = 0

  constructor(stage: ArenaStage, colors: [string, string]) {
    this.stage = stage
    this.colors = colors
  }

  /** Die Szene löscht die Leinwand vorher (darunter liegt schon das Kampf-Orakel). */
  draw(ctx: CanvasRenderingContext2D, size: Size, driver: ArenaDriver, t: number, anchor: Point | null = null): void {
    const dt = this.last ? Math.min(0.1, t - this.last) : 0
    this.last = t
    const s = driver.state
    if (s.phase !== 'aim' || hand(s, s.turn).length === 0) {
      if (this.ball) this.ball.group.visible = false
      return
    }
    const cam = this.stage.camera
    const unit = s.units[s.turn][s.selected[s.turn]]
    const aim = driver.aim, power = aim?.power ?? 0, back = aim?.back ?? false
    const angle = aim?.angle ?? (s.turn ? 1 : -1) * Math.PI / 2
    const from = LAUNCH[s.turn]
    const bx = from.x - Math.cos(angle) * Math.min(power, THROW.maxPower) * PULL
    const by = from.y - Math.sin(angle) * Math.min(power, THROW.maxPower) * PULL

    if (this.ballUnit !== unit) {
      this.ball?.dispose()
      this.ball = new BallMesh(unit.creature, this.colors[unit.side])
      this.ball.roll.rotation.order = 'ZYX' // erst drehen, dann neigen – sonst eiert die Kugel
      this.ballUnit = unit
      this.stage.scene.add(this.ball.group)
    }
    const ball = this.ball as BallMesh
    ball.group.visible = true
    place(ball.group.position, bx, by, BALL.closed / 100)
    // Drall sichtbar: im Uhrzeigersinn (von oben) = Plus = Kurve zur rechten Seite des Werfers, leicht zur Seite geneigt
    const spin = aim?.spin ?? spinOf(s.spinSteps[s.turn])
    this.yaw -= spin * SPIN_SHOW_TURNS * TAU * dt
    ball.roll.rotation.set(0, this.yaw, -spin * 0.3 * (s.turn === 0 ? 1 : -1))
    this.drawSpin(ctx, size, bx, by, spin)

    // Gummiband zwischen den Pfosten – grau in der Ablage-Zone
    const wild = power > 1
    const [l, r] = this.stage.posts[s.turn].map((p) => projectPoint(cam, p, size))
    const b = project(cam, bx, by, 0.2, size)
    ctx.strokeStyle = back ? GREY : wild ? '#ff5d5d' : '#ffe066'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(b.x, b.y); ctx.lineTo(r.x, r.y); ctx.stroke()
    if (aim && !aim.byOwl) this.drawZone(ctx, size, s.modes[s.turn] === 'leicht', anchor, back)
    if (back) return this.drawPutBack(ctx, size, bx, by, t)
    this.drawStartRing(ctx, size, driver, bx, by)
    if (!aim || power <= 0.05) return

    // Bahn-Punkte mit Drall-Kurve (wie im Spiel, nur gröber gerechnet)
    // Zielstrahl (Glimmi): ganze Bahn, auch nach Zusammenstößen (rechnet mit Kopien der Kugeln auf dem Feld)
    const beam = unit.creature.ability === 'zielstrahl' && !aim.byOwl
    const level = s.modes[s.turn], seconds = previewSeconds(level), full = beam || !Number.isFinite(seconds)
    const steps = full ? FULL : Math.round(seconds / DT)
    const ghost = makeBody(unit, power, angle, aim.spin)
    const list = beam ? [ghost, ...s.bodies.map((b) => ({ ...b }))] : [ghost]
    ctx.fillStyle = wild ? '#ff8a8acc' : beam ? '#fff6c4ee' : '#ffffffcc'
    for (let n = 0; n < steps && (ghost.vx !== 0 || ghost.vy !== 0); n++) {
      step(list, s.plates, DT)
      if (n % 5 !== 4) continue
      const p = project(cam, ghost.x, ghost.y, 0.05, size)
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill()
    }
    if (full) {
      ctx.setLineDash([8, 6])
      groundRing(ctx, cam, size, ghost.x, ghost.y, BALL.closed + 8, '#ffe066', 0, 0.9)
      ctx.setLineDash([])
    }

    ctx.font = '900 20px Nunito, ui-rounded, system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillStyle = wild ? '#ff7a7a' : '#fff'
    ctx.shadowColor = '#000'
    ctx.shadowBlur = 6
    ctx.fillText(`Stärke ${Math.round(power * 100)} %`, size.w - 14, size.h - 18)
    ctx.shadowBlur = 0
  }

  /** Zwei Bogen-Pfeile kreisen um die Kugel: Richtung = Drehsinn, Länge + Tempo = Stärke (gerade: keine). */
  private drawSpin(ctx: CanvasRenderingContext2D, size: Size, x: number, y: number, spin: number): void {
    if (Math.abs(spin) < 0.01) return
    const len = 0.7 + Math.abs(spin) * 0.8, r = BALL.closed + 13, dir = Math.sign(spin)
    for (const off of [0, Math.PI]) {
      const a0 = -this.yaw + off // gleicher Drehsinn wie die Kugel (Welt-y zeigt nach unten = im Uhrzeigersinn)
      groundArc(ctx, this.stage.camera, size, x, y, r, a0, a0 + dir * len, SPIN_COLOR, 3 + Math.abs(spin) * 2)
    }
  }

  /** Ablage-Zone um den Startpunkt des Fingers: Leicht immer zart sichtbar, sonst nur, wenn der Finger drin ist. */
  private drawZone(ctx: CanvasRenderingContext2D, size: Size, easy: boolean, anchor: Point | null, back: boolean): void {
    if (!anchor || (!easy && !back)) return
    const r = THROW.putBack * THROW.dragShare * Math.min(size.w, size.h)
    ctx.save()
    ctx.globalAlpha = back ? 0.8 : 0.35
    ctx.strokeStyle = '#ffffff'
    ctx.fillStyle = back ? '#bff6ff22' : '#ffffff10'
    ctx.lineWidth = 2.5
    ctx.setLineDash([6, 6])
    ctx.beginPath(); ctx.arc(anchor.x, anchor.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    ctx.restore()
  }

  /** Zurücklegen bereit: Wesen leuchtet, ↩ darüber. */
  private drawPutBack(ctx: CanvasRenderingContext2D, size: Size, x: number, y: number, t: number): void {
    const pulse = 0.5 + 0.5 * Math.sin(t * 8)
    groundRing(ctx, this.stage.camera, size, x, y, BALL.closed + 6 + pulse * 4, '#bff6ff', 1, 0.75 + pulse * 0.25)
    const p = project(this.stage.camera, x, y, 0.62, size)
    backArrow(ctx, p.x, p.y, 22, '#bff6ff')
  }

  /** Spann-Ring: schrumpft im Takt auf die Kugel zu und blitzt – loslassen beim Blitz = Blitzstart. */
  private drawStartRing(ctx: CanvasRenderingContext2D, size: Size, driver: ArenaDriver, x: number, y: number): void {
    const trick = driver.trick
    if (trick?.kind !== 'start') return
    const held = performance.now() - trick.since
    const { k } = startRing(held, trick.level)
    const near = 1 - Math.min(1, startOffset(held, trick.level) / TRICKS.start.good[trick.level])
    const r = BALL.closed + 4 + (1 - k) * BALL.closed * 2.6
    groundRing(ctx, this.stage.camera, size, x, y, r, near > 0.5 ? '#fff6c4' : '#ffd23f', near, 0.55 + near * 0.45)
  }

  dispose(): void {
    this.ball?.dispose()
    this.ball = null
  }
}
