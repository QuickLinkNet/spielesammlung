import * as THREE from 'three'
import type { Tiles } from '../model/island'
import { Critters } from './critters'
import { Effects } from './effects'
import { disposeProps, MAT } from './props'
import { Stage } from './stage'
import { disposeTextures } from './textures'
import { TileLayer, tileCenter } from './tiles'
import { Tweens } from './tweens'

export interface SceneHandlers {
  onTile: (index: number) => void
  onCreature: (id: string) => void
}

const FRAME_MS = 1000 / 45 // höchstens ~45 Bilder/s – schont Akku auf 120-Hz-Geräten
const IDLE_SPIN_MS = 25000

/**
 * Die ganze 3D-Insel. React reicht nur Zustand herein (Felder, Bewohner, Nacht);
 * alles Zeichnen passiert hier. dispose() gibt GPU-Speicher und Listener vollständig frei.
 */
export class IslandScene {
  private readonly stage: Stage
  private readonly tweens = new Tweens()
  private readonly tiles: TileLayer
  private readonly critters: Critters
  private readonly effects = new Effects()
  private readonly ray = new THREE.Raycaster()
  private readonly observer: ResizeObserver
  private night = 0
  private nightTarget = 0
  private lanterns = 0
  private last = 0
  private lastInput = 0
  private down: { x: number; y: number; t: number } | null = null
  private started = false

  private readonly canvas: HTMLCanvasElement
  private readonly handlers: SceneHandlers

  constructor(canvas: HTMLCanvasElement, handlers: SceneHandlers) {
    this.canvas = canvas
    this.handlers = handlers
    this.stage = new Stage(canvas)
    this.tiles = new TileLayer(this.tweens)
    this.critters = new Critters(this.tweens)
    this.stage.scene.add(this.tiles.group, this.critters.group, this.effects.group)

    canvas.addEventListener('pointerdown', this.onDown)
    canvas.addEventListener('pointerup', this.onUp)
    this.observer = new ResizeObserver(() => this.fit())
    this.observer.observe(canvas.parentElement ?? canvas)
    this.fit()
    this.stage.renderer.setAnimationLoop(this.loop)
  }

  private fit(): void {
    const box = (this.canvas.parentElement ?? this.canvas).getBoundingClientRect()
    this.stage.resize(Math.max(1, box.width), Math.max(1, box.height))
  }

  private onDown = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY, t: performance.now() }
    this.lastInput = performance.now()
    this.stage.controls.autoRotate = false
  }

  private onUp = (e: PointerEvent) => {
    const d = this.down
    this.down = null
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || performance.now() - d.t > 600) return
    const box = this.canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1)
    this.ray.setFromCamera(ndc, this.stage.camera)
    const creature = this.critters.hit(this.ray)
    if (creature) return this.handlers.onCreature(creature)
    const hit = this.ray.intersectObjects(this.tiles.blocks, false)[0]
    if (hit) this.handlers.onTile(hit.object.userData.index as number)
  }

  /** Neue Felder; liefert geänderte Indizes. */
  setTiles(tiles: Tiles, animate: boolean): number[] {
    this.lanterns = tiles.filter((t) => t.i === 'laterne').length
    this.effects.setFireflies(this.night > 0.5 ? Math.min(18, this.lanterns * 3) : 0)
    return this.tiles.set(tiles, animate)
  }

  setResidents(ids: string[], tiles: Tiles, arrive: boolean): void {
    this.critters.set(ids, tiles, arrive)
  }

  burstAt(index: number, color: string): void {
    this.effects.burst(tileCenter(index), color)
  }

  setNight(on: boolean): void {
    this.nightTarget = on ? 1 : 0
  }

  private loop = (time: number) => {
    if (time - this.last < FRAME_MS && this.started) return
    const dt = Math.min(0.1, (time - this.last) / 1000)
    this.last = time
    this.started = true
    const t = time / 1000

    if (this.night !== this.nightTarget) {
      this.night += Math.sign(this.nightTarget - this.night) * Math.min(Math.abs(this.nightTarget - this.night), dt * 0.8)
      this.stage.setNight(this.night)
      this.tiles.setNight(this.night)
      MAT.window.emissiveIntensity = 0.15 + this.night * 1.4
      MAT.lamp.emissiveIntensity = 0.3 + this.night * 1.6
      this.effects.setFireflies(this.night > 0.5 ? Math.min(18, this.lanterns * 3) : 0)
    }
    if (!this.stage.controls.autoRotate && time - this.lastInput > IDLE_SPIN_MS) this.stage.controls.autoRotate = true

    this.tweens.update(dt)
    this.tiles.update(t)
    this.critters.update(dt, t)
    this.effects.update(dt, t)
    this.stage.update(dt, t)
    this.stage.render()
  }

  dispose(): void {
    this.stage.renderer.setAnimationLoop(null)
    this.observer.disconnect()
    this.canvas.removeEventListener('pointerdown', this.onDown)
    this.canvas.removeEventListener('pointerup', this.onUp)
    this.tweens.clear()
    this.tiles.dispose()
    this.critters.dispose()
    this.effects.dispose()
    this.stage.dispose()
    disposeProps()
    disposeTextures()
  }
}
