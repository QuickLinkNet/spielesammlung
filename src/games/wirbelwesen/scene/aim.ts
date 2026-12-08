import { LAUNCH } from '../config/arena'
import { BALL, THROW } from '../config/balance'
import { TRICKS } from '../config/tricks'
import { hand } from '../model/match'
import { makeBody, step } from '../model/physics'
import { previewSeconds, startOffset, startRing } from '../model/tricks'
import type { Unit } from '../model/types'
import type { ArenaDriver } from '../play/driver'
import { BallMesh } from './ball'
import { place } from './coords'
import { groundRing, project, projectPoint } from './rings'
import type { Size } from './rings'
import type { ArenaStage } from './stage'

const PULL = 55 // wie weit die Kugel im Gummiband zurückgezogen aussieht (cm bei 100 %)
const DT = 1 / 60 // Vorschau gröber gerechnet als das Spiel – reicht fürs Auge
/** ganze Bahn: höchstens so viele Schritte (≈ 12 s) */
const FULL = 700

/**
 * Zielen: Kugel im Gummiband mit Spann-Ring, Bahn-Punkte mit Drall-Kurve, Stärke in %.
 * Leicht = ganze Bahn + Zielkreis · Normal = nur die erste Sekunde, kein Zielkreis.
 */
export class AimLayer {
  private ball: BallMesh | null = null
  private ballUnit: Unit | null = null
  private readonly stage: ArenaStage
  private readonly colors: [string, string]

  constructor(stage: ArenaStage, colors: [string, string]) {
    this.stage = stage
    this.colors = colors
  }

  draw(ctx: CanvasRenderingContext2D, size: Size, driver: ArenaDriver, t: number): void {
    ctx.clearRect(0, 0, size.w, size.h)
    const s = driver.state
    if (s.phase !== 'aim' || hand(s, s.turn).length === 0) {
      if (this.ball) this.ball.group.visible = false
      return
    }
    const cam = this.stage.camera
    const unit = s.units[s.turn][s.selected[s.turn]]
    const aim = driver.aim, power = aim?.power ?? 0
    const angle = aim?.angle ?? (s.turn ? 1 : -1) * Math.PI / 2
    const from = LAUNCH[s.turn]
    const bx = from.x - Math.cos(angle) * Math.min(power, THROW.maxPower) * PULL
    const by = from.y - Math.sin(angle) * Math.min(power, THROW.maxPower) * PULL

    if (this.ballUnit !== unit) {
      this.ball?.dispose()
      this.ball = new BallMesh(unit.creature, this.colors[unit.side])
      this.ballUnit = unit
      this.stage.scene.add(this.ball.group)
    }
    const ball = this.ball as BallMesh
    ball.group.visible = true
    place(ball.group.position, bx, by, BALL.closed / 100)
    ball.roll.rotation.set(0, t * 2, 0)

    // Gummiband zwischen den Pfosten
    const wild = power > 1
    const [l, r] = this.stage.posts[s.turn].map((p) => projectPoint(cam, p, size))
    const b = project(cam, bx, by, 0.2, size)
    ctx.strokeStyle = wild ? '#ff5d5d' : '#ffe066'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(b.x, b.y); ctx.lineTo(r.x, r.y); ctx.stroke()
    this.drawStartRing(ctx, size, driver, bx, by)
    if (!aim || power <= 0.05) return

    // Bahn-Punkte mit Drall-Kurve (wie im Spiel, nur gröber gerechnet)
    const level = s.modes[s.turn], seconds = previewSeconds(level), full = !Number.isFinite(seconds)
    const steps = full ? FULL : Math.round(seconds / DT)
    const ghost = makeBody(unit, power, angle, aim.spin), list = [ghost]
    ctx.fillStyle = wild ? '#ff8a8acc' : '#ffffffcc'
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
