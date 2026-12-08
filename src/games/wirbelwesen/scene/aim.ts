import * as THREE from 'three'
import { LAUNCH } from '../config/arena'
import { BALL, THROW } from '../config/balance'
import { hand } from '../model/match'
import { makeBody, simulate } from '../model/physics'
import type { Unit } from '../model/types'
import type { ArenaDriver } from '../play/MatchController'
import { BallMesh } from './ball'
import { place } from './coords'
import type { ArenaStage } from './stage'

const PULL = 55 // wie weit die Kugel im Gummiband zurückgezogen aussieht (cm bei 100 %)

/** Zielen: Kugel im Gummiband, Vorschau-Punkte der Bahn (ohne Drall), Zielkreis, Stärke in %. */
export class AimLayer {
  private ball: BallMesh | null = null
  private ballUnit: Unit | null = null
  private readonly stage: ArenaStage
  private readonly colors: [string, string]
  private readonly v = new THREE.Vector3()

  constructor(stage: ArenaStage, colors: [string, string]) {
    this.stage = stage
    this.colors = colors
  }

  private screen(x: number, y: number, h: number, size: { w: number; h: number }) {
    place(this.v, x, y, h).project(this.stage.camera)
    return { x: (this.v.x + 1) / 2 * size.w, y: (1 - this.v.y) / 2 * size.h }
  }

  draw(ctx: CanvasRenderingContext2D, size: { w: number; h: number }, driver: ArenaDriver, t: number): void {
    ctx.clearRect(0, 0, size.w, size.h)
    const s = driver.state
    if (s.phase !== 'aim' || hand(s, s.turn).length === 0) {
      if (this.ball) this.ball.group.visible = false
      return
    }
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
    const [l, r] = this.stage.posts[s.turn].map((p) => { this.v.copy(p).project(this.stage.camera); return { x: (this.v.x + 1) / 2 * size.w, y: (1 - this.v.y) / 2 * size.h } })
    const b = this.screen(bx, by, 0.2, size)
    ctx.strokeStyle = wild ? '#ff5d5d' : '#ffe066'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(b.x, b.y); ctx.lineTo(r.x, r.y); ctx.stroke()
    if (power <= 0.05) return

    // Vorschau: wohin die Kugel ohne Drall rollen würde
    const ghost = [makeBody(unit, power, angle, 0)]
    ctx.fillStyle = wild ? '#ff8a8acc' : '#ffffffcc'
    simulate(ghost, s.plates, 1 / 60, 700, (n) => {
      if (n % 5 !== 4) return
      const p = this.screen(ghost[0].x, ghost[0].y, 0.05, size)
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill()
    })
    const end = this.screen(ghost[0].x, ghost[0].y, 0.06, size)
    const side = this.screen(ghost[0].x + BALL.closed + 8, ghost[0].y, 0.06, size)
    const rx = Math.abs(side.x - end.x)
    ctx.strokeStyle = '#ffe066'
    ctx.lineWidth = 4
    ctx.setLineDash([8, 6])
    ctx.beginPath(); ctx.ellipse(end.x, end.y, rx, rx * 0.6, 0, 0, Math.PI * 2); ctx.stroke()
    ctx.setLineDash([])

    ctx.font = '900 20px Nunito, ui-rounded, system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillStyle = wild ? '#ff7a7a' : '#fff'
    ctx.shadowColor = '#000'
    ctx.shadowBlur = 6
    ctx.fillText(`Stärke ${Math.round(power * 100)} %`, size.w - 14, size.h - 18)
    ctx.shadowBlur = 0
  }

  dispose(): void {
    this.ball?.dispose()
    this.ball = null
  }
}
