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
