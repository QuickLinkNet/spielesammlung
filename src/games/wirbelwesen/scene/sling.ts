import * as THREE from 'three'
import { THROW } from '../config/balance'
import type { ArenaDriver } from '../play/driver'
import { toWorld } from './coords'
import type { Size } from './rings'

/**
 * Finger → Partie. Schleuder: Finger aufs Feld = greifen (grab, Drall kommt vom Drall-Rad), zurückziehen = zielen,
 * loslassen = Wurf (Blitzstart) – oder Zurücklegen, wenn der Finger wieder in der Ablage-Zone ist.
 * Liegt die Kugel im Plopp-Ring, ist jeder Tipp der Super-Plopp-Versuch.
 * Nur ein Finger zählt (Handballen, zweiter Finger, rechte Maustaste werden ignoriert).
 */
export class SlingInput {
  /** Start des Ziehens: Finger, Welt-Punkt (Richtung) + Bildschirm-Punkt (Stärke) */
  private drag: { id: number; x: number; y: number; sx: number; sy: number } | null = null
  private readonly ray = new THREE.Raycaster()
  private readonly floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  private readonly hit = new THREE.Vector3()
  private readonly el: HTMLCanvasElement
  private readonly camera: THREE.Camera
  private readonly driver: ArenaDriver
  private readonly size: Size

  constructor(el: HTMLCanvasElement, camera: THREE.Camera, driver: ArenaDriver, size: Size) {
    this.el = el
    this.camera = camera
    this.driver = driver
    this.size = size
    el.addEventListener('pointerdown', this.onDown)
    el.addEventListener('pointermove', this.onMove)
    el.addEventListener('pointerup', this.onUp)
    el.addEventListener('pointercancel', this.onCancel)
    el.addEventListener('lostpointercapture', this.onCancel)
  }

  get dragging(): boolean {
    return this.drag !== null
  }

  /** Wo der Finger aufgesetzt hat (CSS-Pixel auf der Leinwand) = Mitte der Ablage-Zone; null = niemand zieht. */
  get anchor(): { x: number; y: number } | null {
    if (!this.drag) return null
    const r = this.el.getBoundingClientRect()
    return { x: this.drag.sx - r.left, y: this.drag.sy - r.top }
  }

  private worldAt(e: PointerEvent): { x: number; y: number } | null {
    const r = this.el.getBoundingClientRect()
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    this.ray.setFromCamera(ndc, this.camera)
    return this.ray.ray.intersectPlane(this.floor, this.hit) ? toWorld(this.hit) : null
  }

  private readonly onDown = (e: PointerEvent) => {
    if (this.drag || !e.isPrimary || e.button > 0) return
    if (this.driver.canTap()) return this.driver.ploppTap()
    if (!this.driver.canAim()) return
    const p = this.worldAt(e)
    if (!p) return
    this.el.setPointerCapture?.(e.pointerId)
    this.drag = { id: e.pointerId, ...p, sx: e.clientX, sy: e.clientY }
    this.driver.grab()
  }

  private readonly onMove = (e: PointerEvent) => {
    if (this.drag?.id !== e.pointerId) return
    const p = this.worldAt(e)
    if (!this.drag || !p) return
    const full = THROW.dragShare * Math.min(this.size.w, this.size.h)
    const power = Math.hypot(e.clientX - this.drag.sx, e.clientY - this.drag.sy) / full
    this.driver.aimAt(power, Math.atan2(this.drag.y - p.y, this.drag.x - p.x))
  }

  private readonly onUp = (e: PointerEvent) => {
    if (this.drag?.id !== e.pointerId) return
    this.drag = null
    this.driver.release()
  }

  /** Abgebrochen (System-Geste, Finger verloren): nicht werfen, Zielen vergessen. */
  private readonly onCancel = (e: PointerEvent) => {
    if (this.drag?.id !== e.pointerId) return
    this.drag = null
    this.driver.cancelAim()
  }

  dispose(): void {
    this.el.removeEventListener('pointerdown', this.onDown)
    this.el.removeEventListener('pointermove', this.onMove)
    this.el.removeEventListener('pointerup', this.onUp)
    this.el.removeEventListener('pointercancel', this.onCancel)
    this.el.removeEventListener('lostpointercapture', this.onCancel)
  }
}
