import * as THREE from 'three'
import { BALL, THROW } from '../config/balance'
import { ELEMENTS } from '../config/elements'
import { plateAt } from '../model/physics'
import { spinNow } from '../model/tips'
import type { Body, MatchEvent, Plate } from '../model/types'
import type { ArenaDriver } from '../play/MatchController'
import { AimLayer } from './aim'
import { ArtLibrary } from './artLibrary'
import { BallMesh } from './ball'
import { place, toWorld } from './coords'
import { CreatureFigure } from './figure'
import { FrameWatch } from './frameWatch'
import { Particles } from './particles'
import { PlateLayer } from './plates'
import { ArenaStage } from './stage'

const FRAME_MS = 1000 / 60 // 120-Hz-Geräte: jedes zweite Bild auslassen – schont den Akku
/** Ruhige Momente (nichts rollt, niemand zielt): 30 Bilder/s reichen – Tablet bleibt kühler */
const CALM_MS = 1000 / 30

export interface ArenaHandlers {
  /** Zusammenstoß mit spürbarer Wucht (für Ton) */
  onHit?: (force: number) => void
  /** Fehler beim Zeichnen: Szene hat angehalten, die Ansicht soll neu aufbauen */
  onCrash?: () => void
}

/**
 * Die ganze 3D-Arena. Liest die Partie über den ArenaDriver, zeichnet Kugeln, Wesen, Platten, Funken
 * und übersetzt Fingerbewegungen in Zielen + Wurf. dispose() gibt GPU-Speicher und Listener frei.
 */
export class ArenaScene {
  private readonly stage: ArenaStage
  private readonly plates: PlateLayer
  private readonly particles = new Particles()
  private readonly art = new ArtLibrary()
  private readonly aim: AimLayer
  private readonly balls = new Map<Body, BallMesh>()
  private readonly figures = new Map<Body, CreatureFigure>()
  private readonly pops = new Map<Body, number>()
  private readonly overlay: CanvasRenderingContext2D
  private readonly observer: ResizeObserver
  private readonly offEvents: () => void
  private readonly ray = new THREE.Raycaster()
  private readonly floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  private readonly hit = new THREE.Vector3()
  private readonly size = { w: 1, h: 1 }
  private readonly gl: HTMLCanvasElement
  private readonly fx: HTMLCanvasElement
  private readonly driver: ArenaDriver
  private readonly colors: [string, string]
  private readonly handlers: ArenaHandlers
  private readonly frames = new FrameWatch()
  /** Start des Ziehens: Finger, Welt-Punkt (Richtung) + Bildschirm-Punkt (Stärke) */
  private drag: { id: number; x: number; y: number; sx: number; sy: number } | null = null
  private shake = 0
  private last = 0

  constructor(gl: HTMLCanvasElement, fx: HTMLCanvasElement, driver: ArenaDriver, colors: [string, string], handlers: ArenaHandlers = {}) {
    this.gl = gl
    this.fx = fx
    this.driver = driver
    this.colors = colors
    this.handlers = handlers
    this.stage = new ArenaStage(gl, colors)
    this.plates = new PlateLayer(driver.state.plates)
    this.aim = new AimLayer(this.stage, colors)
    this.stage.scene.add(this.plates.group, this.particles.points)
    const ctx = fx.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D fehlt')
    this.overlay = ctx
    this.offEvents = driver.on(this.onEvent)
    fx.addEventListener('pointerdown', this.onDown)
    fx.addEventListener('pointermove', this.onMove)
    fx.addEventListener('pointerup', this.onUp)
    fx.addEventListener('pointercancel', this.onCancel)
    fx.addEventListener('lostpointercapture', this.onCancel)
    this.observer = new ResizeObserver(() => this.fit())
    this.observer.observe(gl.parentElement ?? gl)
    this.fit()
    this.stage.renderer.setAnimationLoop(this.loop)
  }

  private fit(): void {
    const box = (this.gl.parentElement ?? this.gl).getBoundingClientRect()
    const w = Math.max(1, box.width), h = Math.max(1, box.height), d = Math.min(window.devicePixelRatio || 1, 1.5)
    this.size.w = w
    this.size.h = h
    this.stage.resize(w, h)
    this.fx.width = Math.round(w * d)
    this.fx.height = Math.round(h * d)
    this.overlay.setTransform(d, 0, 0, d, 0, 0)
  }

  private worldAt(e: PointerEvent): { x: number; y: number } | null {
    const r = this.fx.getBoundingClientRect()
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    this.ray.setFromCamera(ndc, this.stage.camera)
    return this.ray.ray.intersectPlane(this.floor, this.hit) ? toWorld(this.hit) : null
  }

  // Schleuder: irgendwo aufs Feld tippen, zurückziehen, loslassen. Nur ein Finger zählt
  // (Handballen, zweiter Finger, rechte Maustaste werden ignoriert).
  private readonly onDown = (e: PointerEvent) => {
    if (this.drag || !e.isPrimary || e.button > 0 || !this.driver.canAim()) return
    const p = this.worldAt(e)
    if (!p) return
    this.fx.setPointerCapture?.(e.pointerId)
    this.drag = { id: e.pointerId, ...p, sx: e.clientX, sy: e.clientY }
    this.driver.aimAt(0, -Math.PI / 2)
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
    this.driver.release(spinNow())
  }

  /** Abgebrochen (System-Geste, Finger verloren): nicht werfen, Zielen vergessen. */
  private readonly onCancel = (e: PointerEvent) => {
    if (this.drag?.id !== e.pointerId) return
    this.drag = null
    this.driver.cancelAim()
  }

  private readonly onEvent = (e: MatchEvent) => {
    if (e.type === 'plopp') {
      this.pops.set(e.body, 0)
      this.particles.burst(e.body.x, e.body.y, ELEMENTS[e.body.unit.creature.element].light, 36)
    } else if (e.type === 'plateWon') {
      this.particles.burst(e.plate.x, e.plate.y, this.colors[e.side], 60, 0.2)
    } else if (e.type === 'battle') {
      this.shake = 0.4
    }
  }

  private readonly loop = (now: number) => {
    try {
      this.frame(now)
    } catch (err) {
      // Lieber neu aufbauen als ein eingefrorenes Bild: die Partie selbst bleibt erhalten.
      this.stage.renderer.setAnimationLoop(null)
      console.error('Wirbelwesen: Arena angehalten', err)
      this.handlers.onCrash?.()
    }
  }

  private frame(now: number): void {
    const busy = this.driver.state.phase === 'roll' || this.drag !== null || this.shake > 0 || this.driver.aim !== null
    const gap = now - this.last
    if (this.last && gap < (busy ? FRAME_MS : CALM_MS) * 0.85) return
    const dt = this.last ? Math.min(0.05, gap / 1000) : 1 / 60
    if (this.last && busy && this.frames.isSlow(gap, this.stage.pixelRatio)) this.stage.lowerResolution()
    this.last = now
    const t = now / 1000
    for (const h of this.driver.tick(dt)) {
      if (h.force <= 90) continue
      this.particles.burst(h.x, h.y, h.wall ? '#ffcf5a' : '#ffffff', 8)
      this.handlers.onHit?.(h.force)
      if (h.force > 380) this.shake = Math.max(this.shake, 0.18)
    }
    this.syncBodies(dt, t)
    this.particles.update(dt)
    this.shake = Math.max(0, this.shake - dt)
    this.stage.render(t, this.shake)
    this.aim.draw(this.overlay, this.size, this.driver, t)
  }

  /** Kugeln + Wesen an die Partie angleichen: neue anlegen, weggeräumte freigeben. */
  private syncBodies(dt: number, t: number): void {
    const s = this.driver.state, live = new Set(s.bodies), occupied = new Set<Plate>()
    for (const [b, ball] of this.balls) {
      if (live.has(b)) continue
      ball.dispose()
      this.figures.get(b)?.dispose()
      this.balls.delete(b)
      this.figures.delete(b)
      this.pops.delete(b)
    }
    for (const b of s.bodies) {
      let ball = this.balls.get(b)
      if (!ball) {
        ball = new BallMesh(b.unit.creature, this.colors[b.unit.side])
        this.stage.scene.add(ball.group)
        this.balls.set(b, ball)
      }
      place(ball.group.position, b.x, b.y, BALL.closed / 100)
      if (!b.open) { ball.rolling(b.rot, Math.sign(b.vy || 1), b.spin); continue }
      const plate = plateAt(s.plates, b.x, b.y)
      if (plate) occupied.add(plate)
      const pop = Math.min(1, (this.pops.get(b) ?? 1) + dt * 2.4)
      this.pops.set(b, pop)
      ball.popped(pop, t, b.unit.slot, dt)
      let figure = this.figures.get(b)
      if (!figure) {
        figure = new CreatureFigure(b.unit.creature, this.art)
        this.stage.scene.add(figure.group)
        this.figures.set(b, figure)
      }
      figure.update(b, pop, t, this.stage.camera, this.art)
    }
    this.plates.update(t, occupied)
  }

  dispose(): void {
    this.stage.renderer.setAnimationLoop(null)
    this.observer.disconnect()
    this.offEvents()
    this.fx.removeEventListener('pointerdown', this.onDown)
    this.fx.removeEventListener('pointermove', this.onMove)
    this.fx.removeEventListener('pointerup', this.onUp)
    this.fx.removeEventListener('pointercancel', this.onCancel)
    this.fx.removeEventListener('lostpointercapture', this.onCancel)
    this.balls.forEach((b) => b.dispose())
    this.figures.forEach((f) => f.dispose())
    this.plates.dispose()
    this.particles.dispose()
    this.aim.dispose()
    this.art.dispose()
    this.stage.dispose()
  }
}
