import type * as THREE from 'three'
import { PLATE_SIZE } from '../config/arena'
import type { MatchState, Plate, Side } from '../model/types'
import { groundRing, project } from './rings'
import type { Point, Size } from './rings'

/** Fahne rammt sich in die Platte (ms) · bleibt danach stehen (ms), dann verblasst sie */
const RAM_MS = 650
const LINGER_MS = 1500
/** Fahne über dem Namensschild des Halters: Fuß und Spitze (Höhe in m) */
const FLAG_FOOT = 1.18
const FLAG_TOP = 2.1
/** Ring um die Platte: so viele Tick-Punkte, einer leuchtet pro Sekunde mehr */
const TICKS = 8
const RING_R = Math.max(PLATE_SIZE.w, PLATE_SIZE.h) / 2 + 10

interface Ram { plate: Plate; side: Side; born: number }

/**
 * Halten/Erobern sichtbar machen (2D über der Arena): Fahne in Seitenfarbe über dem Halter,
 * tickender Ring um die gehaltene Platte – und bei „EROBERT!“ rammt sich die Fahne in die Platte.
 */
export class HoldLayer {
  private readonly rams: Ram[] = []
  private readonly camera: THREE.Camera
  private readonly colors: [string, string]

  constructor(camera: THREE.Camera, colors: [string, string]) {
    this.camera = camera
    this.colors = colors
  }

  /** Platte erobert: Fahne fällt von oben in die Mitte der Platte. */
  ram(plate: Plate, side: Side): void {
    this.rams.push({ plate, side, born: performance.now() })
  }

  draw(ctx: CanvasRenderingContext2D, size: Size, s: MatchState, calm: boolean): void {
    const now = performance.now()
    for (const plate of s.plates) {
      if (plate.held === null || plate.wonBy !== null) continue
      const color = this.colors[plate.held]
      this.ring(ctx, size, plate, color, now, calm)
      const holder = s.bodies.find((b) => b.unit.side === plate.held && b.unit.slot === plate.holder)
      if (holder) this.flag(ctx, size, holder.x, holder.y, FLAG_FOOT, color, 1, now)
    }
    for (let i = this.rams.length - 1; i >= 0; i--) {
      const r = this.rams[i], ms = now - r.born
      if (ms > RAM_MS + LINGER_MS) { this.rams.splice(i, 1); continue }
      const k = calm ? 1 : Math.min(1, ms / RAM_MS)
      // fällt beschleunigt, steckt dann fest (Fuß knapp über der Platte)
      const foot = 0.06 + (FLAG_FOOT + 0.6) * (1 - k * k)
      const fade = ms < RAM_MS + LINGER_MS * 0.6 ? 1 : 1 - (ms - RAM_MS - LINGER_MS * 0.6) / (LINGER_MS * 0.4)
      this.flag(ctx, size, r.plate.x, r.plate.y, foot, this.colors[r.side], fade, now, 1.4)
    }
  }

  /** Ring mit Tick-Punkten: ein Punkt mehr pro Sekunde, der Ring pulst im Sekundentakt. */
  private ring(ctx: CanvasRenderingContext2D, size: Size, plate: Plate, color: string, now: number, calm: boolean): void {
    const sec = now / 1000, beat = calm ? 0.5 : 1 - (sec % 1)
    groundRing(ctx, this.camera, size, plate.x, plate.y, RING_R, color, beat * 0.7, 0.5 + 0.4 * beat)
    const lit = Math.floor(sec) % (TICKS + 1)
    ctx.save()
    for (let k = 0; k < TICKS; k++) {
      const a = -Math.PI / 2 + (k / TICKS) * Math.PI * 2
      const p = project(this.camera, plate.x + Math.cos(a) * RING_R, plate.y + Math.sin(a) * RING_R, 0.05, size)
      ctx.fillStyle = k < lit ? '#ffffff' : color
      ctx.globalAlpha = k < lit ? 1 : 0.55
      ctx.beginPath()
      ctx.arc(p.x, p.y, k < lit ? 5 : 3.5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  /** Fahnenmast von foot nach oben, Wimpel weht leicht. scale = größer (beim Einrammen). */
  private flag(ctx: CanvasRenderingContext2D, size: Size, x: number, y: number, foot: number, color: string, alpha: number,
    now: number, scale = 1): void {
    const base = project(this.camera, x, y, foot, size)
    const top = project(this.camera, x, y, foot + (FLAG_TOP - FLAG_FOOT) * scale, size)
    const len = Math.max(28, base.y - top.y), wave = Math.sin(now / 180) * 0.12
    const tip: Point = { x: top.x + len * 0.75, y: top.y + len * (0.2 + wave) }
    ctx.save()
    ctx.globalAlpha = Math.max(0, alpha)
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#1a1050'
    ctx.lineWidth = 7
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke()
    ctx.strokeStyle = '#f4ecd8'
    ctx.lineWidth = 4
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke()
    ctx.fillStyle = color
    ctx.strokeStyle = '#1a1050'
    ctx.lineWidth = 2.5
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(top.x, top.y)
    ctx.quadraticCurveTo(top.x + len * 0.4, top.y - len * wave * 0.5, tip.x, tip.y)
    ctx.lineTo(top.x, top.y + len * 0.42)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  dispose(): void {
    this.rams.length = 0
  }
}
