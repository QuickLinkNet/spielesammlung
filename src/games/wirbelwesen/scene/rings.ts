import * as THREE from 'three'
import { place } from './coords'

export interface Size { w: number; h: number }
export interface Point { x: number; y: number }

const v = new THREE.Vector3()

/** Welt-Punkt (cm, Höhe in m) → Bildschirm-Punkt auf der 2D-Leinwand. */
export function project(camera: THREE.Camera, x: number, y: number, h: number, size: Size): Point {
  place(v, x, y, h).project(camera)
  return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h }
}

/** Punkt der 3D-Szene → Bildschirm-Punkt. */
export function projectPoint(camera: THREE.Camera, p: THREE.Vector3, size: Size): Point {
  v.copy(p).project(camera)
  return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h }
}

/**
 * Ring flach auf dem Boden um (x, y) mit Radius r (cm) – als Ellipse gezeichnet, passend zur Kamera.
 * glow = 0 … 1: dicker und heller (Blitz / Treffer-Moment).
 */
export function groundRing(ctx: CanvasRenderingContext2D, camera: THREE.Camera, size: Size, x: number, y: number, r: number,
  color: string, glow = 0, alpha = 1): void {
  const c = project(camera, x, y, 0.04, size)
  const side = project(camera, x + r, y, 0.04, size), near = project(camera, x, y + r, 0.04, size)
  const rx = Math.max(2, Math.hypot(side.x - c.x, side.y - c.y)), ry = Math.max(2, Math.hypot(near.x - c.x, near.y - c.y))
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 6 + glow * 18
  ctx.lineWidth = 4 + glow * 5
  ctx.beginPath()
  ctx.ellipse(c.x, c.y, rx, ry, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

/**
 * Bogen-Pfeil flach auf dem Boden um (x, y): von Winkel `from` nach `to` (rad, Welt), Spitze am Ende.
 * Zeigt den Drall: Richtung = Drehsinn, Länge = Stärke.
 */
export function groundArc(ctx: CanvasRenderingContext2D, camera: THREE.Camera, size: Size, x: number, y: number, r: number,
  from: number, to: number, color: string, width = 4): void {
  const n = 14, pts: Point[] = []
  for (let k = 0; k <= n; k++) {
    const a = from + ((to - from) * k) / n
    pts.push(project(camera, x + Math.cos(a) * r, y + Math.sin(a) * r, 0.04, size))
  }
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 8
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  pts.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
  ctx.stroke()
  const tip = pts[n], back = pts[n - 2], ang = Math.atan2(tip.y - back.y, tip.x - back.x), h = width * 2.6
  ctx.beginPath()
  ctx.moveTo(tip.x + Math.cos(ang) * h * 0.7, tip.y + Math.sin(ang) * h * 0.7)
  ctx.lineTo(tip.x + Math.cos(ang + 2.4) * h, tip.y + Math.sin(ang + 2.4) * h)
  ctx.lineTo(tip.x + Math.cos(ang - 2.4) * h, tip.y + Math.sin(ang - 2.4) * h)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/** ↩ als gezeichneter Pfeil (Zurücklegen) – ohne Schriftart-Lücken auf alten Tablets. */
export function backArrow(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = '#1a1050'
  ctx.lineWidth = s * 0.42
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const path = () => {
    ctx.beginPath()
    ctx.moveTo(s * 0.7, s * 0.55)
    ctx.lineTo(s * 0.7, 0)
    ctx.arc(s * 0.2, 0, s * 0.5, 0, -Math.PI / 2, true)
    ctx.lineTo(-s * 0.55, -s * 0.5)
    ctx.moveTo(-s * 0.2, -s * 0.85)
    ctx.lineTo(-s * 0.6, -s * 0.5)
    ctx.lineTo(-s * 0.2, -s * 0.15)
  }
  path()
  ctx.stroke()
  ctx.strokeStyle = color
  ctx.lineWidth = s * 0.2
  path()
  ctx.stroke()
  ctx.restore()
}
