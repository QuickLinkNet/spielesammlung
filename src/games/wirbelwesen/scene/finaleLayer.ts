import type * as THREE from 'three'
import { PLATE_SIZE } from '../config/arena'
import { finalePlates } from '../model/finale'
import type { MatchState, Plate, Side } from '../model/types'
import { groundRing, project } from './rings'
import type { Size } from './rings'

/** Glühen knapp außerhalb des Plattenrands – innen bleiben Wesen, Plopp-Ring und Bahn-Punkte frei */
const RING_R = Math.max(PLATE_SIZE.w, PLATE_SIZE.h) / 2 + 14
/** Auszählen: Platte blitzt auf (ms) · Punkt fliegt zur Seite (ms) */
const FLASH_MS = 900
const FLY_MS = 750

interface Count { plate: Plate; side: Side; born: number }

/**
 * Boccia-Finale sichtbar machen (2D über der Arena):
 * - während der Partie: jede Platte, die gerade für eine Seite zählen würde, glüht dezent in deren Farbe (unter allem anderen);
 * - beim Auszählen nach dem Schlussgong: Platte blitzt hell auf, ein Punkt in Seitenfarbe fliegt zur Seite hoch (zum Namen im Kopf).
 */
export class FinaleLayer {
  private readonly counts: Count[] = []
  private readonly camera: THREE.Camera
  private readonly colors: [string, string]

  constructor(camera: THREE.Camera, colors: [string, string]) {
    this.camera = camera
    this.colors = colors
  }

  /** Eine Platte wird ausgezählt. */
  count(plate: Plate, side: Side): void {
    this.counts.push({ plate, side, born: performance.now() })
  }

  draw(ctx: CanvasRenderingContext2D, size: Size, s: MatchState, calm: boolean): void {
    if (!s.rules.throwLimit) return
    // neue Partie (Übung: nach verlorenem Finale neu aufgestellt) → Auszählung vergessen
    if (s.phase !== 'over') this.counts.length = 0
    const now = performance.now()
    const counted = new Set(this.counts.map((c) => c.plate.id))
    // dezent: langsamer Puls, wenig Deckkraft – nach dem Auszählen bleibt die Platte kräftig in Seitenfarbe
    const beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(now / 520)
    for (const { plate, side } of finalePlates(s)) {
      if (counted.has(plate.id)) continue
      groundRing(ctx, this.camera, size, plate.x, plate.y, RING_R, this.colors[side], 0.1 + beat * 0.25, 0.28 + beat * 0.2)
    }
    for (const c of this.counts) {
      const ms = now - c.born, color = this.colors[c.side]
      const flash = Math.max(0, 1 - ms / FLASH_MS)
      groundRing(ctx, this.camera, size, c.plate.x, c.plate.y, RING_R + (calm ? 0 : flash * 18), color, 0.6 + flash * 0.4, 0.85)
      if (ms < FLY_MS) this.fly(ctx, size, c, ms / FLY_MS, color)
    }
  }

  /** Punkt fliegt im Bogen von der Platte zur Seite des Spielers (links oben = du, rechts oben = Gegner). */
  private fly(ctx: CanvasRenderingContext2D, size: Size, c: Count, k: number, color: string): void {
    const from = project(this.camera, c.plate.x, c.plate.y, 0.5, size)
    const to = { x: c.side === 0 ? size.w * 0.18 : size.w * 0.82, y: 8 }
    const e = 1 - (1 - k) * (1 - k)
    const x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e - Math.sin(k * Math.PI) * 60
    const r = 13 - 4 * k
    ctx.save()
    ctx.globalAlpha = 1 - k * 0.3
    ctx.fillStyle = color
    ctx.strokeStyle = '#1a1050'
    ctx.lineWidth = 3
    ctx.shadowColor = color
    ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  dispose(): void {
    this.counts.length = 0
  }
}
