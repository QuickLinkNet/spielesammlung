import type * as THREE from 'three'
import { ABILITIES } from '../config/abilities'
import type { AbilityId } from '../config/abilities'
import { BALL } from '../config/balance'
import { TRICKS } from '../config/tricks'
import { starOf } from '../model/tricks'
import type { Body } from '../model/types'
import type { ArenaDriver } from '../play/driver'
import { groundRing, project } from './rings'
import type { Size } from './rings'

interface Pop { text: string; color: string; x: number; y: number; born: number; px: number }

const POP_MS = 1100
/** dieselbe Fähigkeit so lange nicht noch einmal zeigen (ms) */
const ABILITY_QUIET_MS = 3500
const STAR_RISE_MS = 700
const FONT = 'Nunito, ui-rounded, system-ui, sans-serif'

/**
 * 2D-Effekte über der Arena: Plopp-Ring, Plopp-Sterne über den Wesen, Schriftzüge („BLITZ!“, „SUPER!“)
 * und die Vignette der Zeitlupe. Zeichnet nach dem Ziel-Layer (der die Leinwand leert).
 */
export class TrickLayer {
  private readonly pops: Pop[] = []
  private readonly stars = new Map<Body, number>()
  private readonly abilitySeen = new Map<AbilityId, number>()
  private readonly camera: THREE.Camera

  constructor(camera: THREE.Camera) {
    this.camera = camera
  }

  /** Schriftzug, der über (x, y) aufsteigt und verblasst. */
  pop(text: string, color: string, x: number, y: number, px = 34): void {
    this.pops.push({ text, color, x, y, born: performance.now(), px })
  }

  /**
   * Fähigkeit löst aus: beim ersten Mal in der Partie Symbol + kurzer Satz („🎾 Flummi! Hüpft weiter!“),
   * danach nur Symbol + Name, kleiner – und dieselbe Fähigkeit höchstens alle ABILITY_QUIET_MS.
   */
  ability(id: AbilityId, x: number, y: number, color: string): void {
    const now = performance.now(), last = this.abilitySeen.get(id)
    if (last !== undefined && now - last < ABILITY_QUIET_MS) return
    const a = ABILITIES[id]
    if (last === undefined) this.pop(`${a.icon} ${a.pop}`, color, x, y - 20, 26)
    else this.pop(`${a.icon} ${a.name}`, color, x, y - 20, 24)
    this.abilitySeen.set(id, now)
  }

  /** Plopp-Stern steigt über dem Wesen auf und bleibt, solange es steht. */
  star(body: Body): void {
    this.stars.set(body, performance.now())
  }

  draw(ctx: CanvasRenderingContext2D, size: Size, driver: ArenaDriver, slowmo: number): void {
    const now = performance.now()
    if (slowmo > 0.01) this.vignette(ctx, size, slowmo)
    this.drawPloppRing(ctx, size, driver, now)
    this.drawStars(ctx, size, driver, now)
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i], k = (now - p.born) / POP_MS
      if (k >= 1) { this.pops.splice(i, 1); continue }
      const at = project(this.camera, p.x, p.y, 0.6 + k * 0.5, size)
      const scale = k < 0.15 ? 0.6 + (k / 0.15) * 0.5 : 1.1 - (k - 0.15) * 0.1
      this.text(ctx, p.text, at.x, at.y, Math.round(p.px * scale), p.color, k < 0.7 ? 1 : (1 - k) / 0.3)
    }
  }

  /** Plopp-Ring: schrumpft auf die Kugel zu – im Moment der Berührung leuchtet er auf. */
  private drawPloppRing(ctx: CanvasRenderingContext2D, size: Size, driver: ArenaDriver, now: number): void {
    const trick = driver.trick
    if (trick?.kind !== 'plopp') return
    const { ring, perfect, good } = TRICKS.plopp
    const ms = now - trick.since, total = ring[trick.level]
    const k = ms / total, off = Math.abs(ms - total)
    const glow = off <= perfect[trick.level] ? 1 : off <= good[trick.level] ? 0.5 : 0
    const r = BALL.closed * (1 + 2.4 * Math.max(0, 1 - k)) + 2
    const fade = k > 1 ? Math.max(0, 1 - (ms - total) / good[trick.level]) : 1
    groundRing(ctx, this.camera, size, trick.body.x, trick.body.y, r, glow ? '#fff6c4' : '#ffd23f', glow, 0.5 + 0.5 * fade)
  }

  private drawStars(ctx: CanvasRenderingContext2D, size: Size, driver: ArenaDriver, now: number): void {
    const bodies = driver.state.bodies
    for (const b of this.stars.keys()) if (!bodies.includes(b)) this.stars.delete(b)
    for (const b of bodies) {
      if (!b.open || b.plopp === 0) continue
      // ohne Aufstieg (z. B. nach Neuaufbau der Szene): Stern gleich oben
      const k = Math.min(1, (now - (this.stars.get(b) ?? 0)) / STAR_RISE_MS), ease = 1 - Math.pow(1 - k, 3)
      const at = project(this.camera, b.x, b.y, 0.35 + ease * 0.95, size)
      this.text(ctx, `⭐+${starOf(b.plopp)}`, at.x, at.y, Math.round(18 + (1 - ease) * 14), '#ffe066', 0.4 + 0.6 * ease)
    }
  }

  private vignette(ctx: CanvasRenderingContext2D, size: Size, k: number): void {
    const g = ctx.createRadialGradient(size.w / 2, size.h / 2, Math.min(size.w, size.h) * 0.3, size.w / 2, size.h / 2, Math.max(size.w, size.h) * 0.75)
    g.addColorStop(0, 'rgba(10, 6, 40, 0)')
    g.addColorStop(1, `rgba(10, 6, 40, ${0.55 * k})`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size.w, size.h)
  }

  private text(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, color: string, alpha: number): void {
    ctx.save()
    ctx.globalAlpha = Math.max(0, alpha)
    ctx.font = `900 ${px}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = Math.max(3, px / 7)
    ctx.strokeStyle = '#1a1050'
    ctx.strokeText(text, x, y)
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
    ctx.restore()
  }

  /** Alles vergessen (z. B. neue Szene). */
  dispose(): void {
    this.pops.length = 0
    this.stars.clear()
  }
}
