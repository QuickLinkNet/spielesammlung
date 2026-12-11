import { ABILITY } from '../config/abilities'
import { LAUNCH } from '../config/arena'
import { BALL } from '../config/balance'
import { ELEMENTS } from '../config/elements'
import { plateAt } from '../model/physics'
import type { Body, Plate } from '../model/types'
import type { ArenaDriver, DriverEvent } from '../play/driver'
import { AimLayer } from './aim'
import { ArtLibrary } from './artLibrary'
import { BallMesh } from './ball'
import { place } from './coords'
import { CreatureFigure } from './figure'
import { FrameWatch } from './frameWatch'
import { HoldLayer } from './holdLayer'
import { OracleLayer } from './oracleLayer'
import { Particles } from './particles'
import { PlateLayer } from './plates'
import { SlingInput } from './sling'
import { ArenaStage } from './stage'
import { TrickLayer } from './trickLayer'
import * as THREE from 'three'

/** Welt-Punkt (cm) → Pixel auf der Leinwand (null = nicht sichtbar). */
export type Projector = (x: number, y: number) => { x: number; y: number } | null

const FRAME_MS = 1000 / 60 // 120-Hz-Geräte: jedes zweite Bild auslassen – schont den Akku
/** Ruhige Momente (nichts rollt, niemand zielt): 30 Bilder/s reichen – Tablet bleibt kühler */
const CALM_MS = 1000 / 30
const TRAIL = ['', '#ffffff', '#ffd23f'] as const

export interface ArenaHandlers {
  /** Zusammenstoß mit spürbarer Wucht (für Ton) */
  onHit?: (force: number) => void
  /** Fehler beim Zeichnen: Szene hat angehalten, die Ansicht soll neu aufbauen */
  onCrash?: () => void
}

/**
 * Die ganze 3D-Arena. Liest die Partie über den ArenaDriver, zeichnet Kugeln, Wesen, Platten, Funken,
 * Ringe und Zeitlupe; Finger gehen über SlingInput an die Partie. dispose() gibt GPU-Speicher und Listener frei.
 */
export class ArenaScene {
  private readonly stage: ArenaStage
  private readonly plates: PlateLayer
  private readonly particles = new Particles()
  private readonly art = new ArtLibrary()
  private readonly aim: AimLayer
  private readonly tricks: TrickLayer
  private readonly holds: HoldLayer
  private readonly oracle: OracleLayer
  /** „Halt durch!“ nur beim ersten Halten der Partie groß einblenden */
  private holdShown = false
  private readonly input: SlingInput
  private readonly balls = new Map<Body, BallMesh>()
  private readonly figures = new Map<Body, CreatureFigure>()
  /** Aufplopp-Fortschritt + Blüten-Größe (Super-Plopp öffnet weiter) */
  private readonly pops = new Map<Body, { k: number; bloom: number }>()
  private readonly overlay: CanvasRenderingContext2D
  private readonly observer: ResizeObserver
  private readonly offEvents: () => void
  private readonly size = { w: 1, h: 1 }
  private readonly gl: HTMLCanvasElement
  private readonly fx: HTMLCanvasElement
  private readonly driver: ArenaDriver
  private readonly colors: [string, string]
  private readonly handlers: ArenaHandlers
  private readonly frames = new FrameWatch()
  /** „Bewegung reduzieren“: keine Kamerafahrt, kein Wackeln */
  private readonly calmMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  private shake = 0
  private slow = 0
  private last = 0

  constructor(gl: HTMLCanvasElement, fx: HTMLCanvasElement, driver: ArenaDriver, colors: [string, string], handlers: ArenaHandlers = {}) {
    this.gl = gl
    this.fx = fx
    this.driver = driver
    this.colors = colors
    this.handlers = handlers
    this.stage = new ArenaStage(gl, colors)
    this.plates = new PlateLayer(driver.state.plates, colors)
    this.aim = new AimLayer(this.stage, colors)
    this.tricks = new TrickLayer(this.stage.camera)
    this.holds = new HoldLayer(this.stage.camera, colors)
    this.oracle = new OracleLayer(this.stage.camera)
    this.stage.scene.add(this.plates.group, this.particles.points)
    const ctx = fx.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D fehlt')
    this.overlay = ctx
    this.offEvents = driver.on(this.onEvent)
    this.input = new SlingInput(fx, this.stage.camera, driver, this.size)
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

  private readonly onEvent = (e: DriverEvent) => {
    if (e.type === 'plopp') {
      const big = e.grade > 0
      this.pops.set(e.body, { k: 0, bloom: 1 + e.grade * 0.08 })
      this.particles.burst(e.body.x, e.body.y, ELEMENTS[e.body.unit.creature.element].light, big ? 60 : 36)
      if (big) {
        this.particles.burst(e.body.x, e.body.y, '#ffe066', 30, 0.5)
        this.tricks.star(e.body)
        this.tricks.pop('SUPER!', '#ffe066', e.body.x, e.body.y)
      }
    } else if (e.type === 'throw' && e.start === 2) {
      const b = this.driver.state.thrown
      if (b) this.tricks.pop('BLITZ!', '#ffd23f', b.x, b.y - 30)
    } else if (e.type === 'ability') {
      this.tricks.ability(e.ability, e.x, e.y, ELEMENTS[e.unit.creature.element].light)
      this.particles.burst(e.x, e.y, ELEMENTS[e.unit.creature.element].light, 24, 0.4)
    } else if (e.type === 'plateWon') {
      this.particles.burst(e.plate.x, e.plate.y, this.colors[e.side], 60, 0.2)
    } else if (e.type === 'hold' && !this.holdShown) {
      this.holdShown = true
      this.tricks.pop('🚩 Halt durch!', this.colors[e.side], e.plate.x, e.plate.y - 30, 30)
    } else if (e.type === 'conquer') {
      this.holds.ram(e.plate, e.side)
      this.particles.burst(e.plate.x, e.plate.y, this.colors[e.side], 70, 0.2)
      this.particles.burst(e.plate.x, e.plate.y, '#ffe066', 30, 0.5)
      this.tricks.pop('EROBERT!', '#ffe066', e.plate.x, e.plate.y - 20, 40)
      this.shake = Math.max(this.shake, 0.25)
    } else if (e.type === 'turn' && (e.left === 3 || e.left === 1)) {
      const at = LAUNCH[e.side]
      this.tricks.pop(e.left === 1 ? 'Letzter Wurf!' : 'Noch 3!', e.left === 1 ? '#ffcf5a' : '#ffffff', at.x, at.y - 60, 30)
    } else if (e.type === 'battle') {
      this.shake = 0.4
    } else if (e.type === 'putBack' || e.type === 'spinSet') {
      const at = LAUNCH[e.side]
      this.particles.burst(at.x, at.y, e.type === 'putBack' ? '#bff6ff' : '#7fe3ff', e.type === 'putBack' ? 16 : 8, 0.25)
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
    const d = this.driver, phase = d.state.phase
    const busy = phase === 'roll' || phase === 'plopp' || this.input.dragging || this.shake > 0 || d.aim !== null || d.trick !== null || this.slow > 0.01
    const gap = now - this.last
    if (this.last && gap < (busy ? FRAME_MS : CALM_MS) * 0.85) return
    const dt = this.last ? Math.min(0.05, gap / 1000) : 1 / 60
    if (this.last && busy && this.frames.isSlow(gap, this.stage.pixelRatio)) this.stage.lowerResolution()
    this.last = now
    const t = now / 1000
    for (const h of d.tick(dt)) {
      if (h.force <= 90) continue
      this.particles.burst(h.x, h.y, h.wall ? '#ffcf5a' : '#ffffff', 8)
      this.handlers.onHit?.(h.force)
      if (h.force > 380) this.shake = Math.max(this.shake, 0.18)
    }
    // Zeitlupe weich ein- und ausblenden
    this.slow += (d.slowmo - this.slow) * Math.min(1, dt * 6)
    this.syncBodies(dt, t)
    this.particles.update(dt)
    this.shake = Math.max(0, this.shake - dt)
    const ball = d.state.thrown
    const focus = !this.calmMotion && ball && this.slow > 0.01 ? { x: ball.x, y: ball.y, k: this.slow } : null
    this.stage.render(t, this.calmMotion ? 0 : this.shake, focus)
    this.overlay.clearRect(0, 0, this.size.w, this.size.h)
    this.oracle.draw(this.overlay, this.size, d)
    this.aim.draw(this.overlay, this.size, d, t, this.input.anchor)
    this.holds.draw(this.overlay, this.size, d.state, this.calmMotion)
    this.tricks.draw(this.overlay, this.size, d, this.slow)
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
      // Hopser: kleiner Bogen in der Luft (0 → hoch → 0)
      const hop = b.air ? Math.sin((b.air / ABILITY.hopser.air) * Math.PI) * 0.45 : 0
      place(ball.group.position, b.x, b.y, BALL.closed / 100 + hop)
      if (!b.open) {
        ball.rolling(b.rot, Math.sign(b.vy || 1), b.spin)
        // Blitz-Schweif: weiß (gut) oder gold (perfekt)
        if (b.start > 0 && (b.vx !== 0 || b.vy !== 0)) this.particles.trail(b.x, b.y, TRAIL[b.start])
        continue
      }
      const plate = plateAt(s.plates, b.x, b.y)
      if (plate) occupied.add(plate)
      const pop = this.pops.get(b) ?? { k: 1, bloom: 1 + b.plopp * 0.08 }
      pop.k = Math.min(1, pop.k + dt * 2.4)
      this.pops.set(b, pop)
      ball.popped(pop.k, t, b.unit.slot, dt, pop.bloom)
      let figure = this.figures.get(b)
      if (!figure) {
        figure = new CreatureFigure(b.unit.creature, this.art)
        this.stage.scene.add(figure.group)
        this.figures.set(b, figure)
      }
      figure.update(b, pop.k, t, this.stage.camera, this.art)
    }
    this.plates.update(t, occupied)
  }

  /** Welt-Punkt (cm, Boden) → CSS-Pixel relativ zur Leinwand – für Hervorhebungen über der Arena. */
  project(x: number, y: number): { x: number; y: number } | null {
    const v = place(new THREE.Vector3(), x, y).project(this.stage.camera)
    if (v.z > 1) return null
    return { x: ((v.x + 1) / 2) * this.size.w, y: ((1 - v.y) / 2) * this.size.h }
  }

  dispose(): void {
    this.stage.renderer.setAnimationLoop(null)
    this.observer.disconnect()
    this.offEvents()
    this.input.dispose()
    this.balls.forEach((b) => b.dispose())
    this.figures.forEach((f) => f.dispose())
    this.plates.dispose()
    this.particles.dispose()
    this.aim.dispose()
    this.tricks.dispose()
    this.holds.dispose()
    this.art.dispose()
    this.stage.dispose()
  }
}
