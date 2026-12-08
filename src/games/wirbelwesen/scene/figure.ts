import * as THREE from 'three'
import type { Creature } from '../config/creatures'
import type { Body } from '../model/types'
import type { ArtEntry, ArtLibrary } from './artLibrary'
import { place } from './coords'
import { badgeTexture } from './textures'

/** Wesen etwa anderthalb Kugeln hoch */
const HEIGHT = 0.6

/** Ein aufgeplopptes Wesen: gemalter Aufsteller (oder 3D-Modell) mit Kampfwert-Schild darüber. */
export class CreatureFigure {
  readonly group = new THREE.Group()
  private readonly creature: Creature
  private readonly art: ArtEntry
  private readonly sprite: THREE.Sprite
  private readonly badge: THREE.Sprite
  private readonly badgeMap: THREE.Texture
  private model: THREE.Object3D | null = null

  constructor(creature: Creature, art: ArtLibrary) {
    this.creature = creature
    this.art = art.texture(creature)
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.art.texture, transparent: true, alphaTest: 0.05, depthWrite: false, toneMapped: false }))
    this.sprite.center.set(0.5, 0.03)
    this.sprite.renderOrder = 4
    this.badgeMap = badgeTexture(creature)
    this.badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.badgeMap, depthTest: false, toneMapped: false, transparent: true }))
    this.badge.scale.set(0.46, 0.18, 1)
    this.badge.renderOrder = 5
    this.group.add(this.sprite, this.badge)
  }

  /** pop 0 → 1: wächst aus der Kugel, dann atmet es leicht und schaut zur Kamera. */
  update(b: Body, pop: number, t: number, camera: THREE.Camera, library: ArtLibrary): void {
    if (!this.model) this.attachModel(library)
    const grow = Math.min(1, Math.max(0, (pop - 0.25) / 0.75))
    const e = grow < 1 ? Math.sin(grow * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) : 1
    const h = HEIGHT * (0.15 + 0.85 * e), breath = 1 + Math.sin(t * 4 + b.unit.slot) * 0.03
    place(this.group.position, b.x, b.y, 0.2 + 0.06 * grow + Math.sin(grow * Math.PI) * 0.18)
    // Textur kann sich ändern (Platzhalter → gemaltes Bild)
    if (this.sprite.material.map !== this.art.texture) {
      this.sprite.material.map = this.art.texture
      this.sprite.material.needsUpdate = true
    }
    this.sprite.scale.set(h * this.art.aspect, h * breath, 1)
    if (this.model) {
      this.model.scale.set(h * 1.05, h * 1.05 * breath, h * 1.05)
      const p = this.group.position
      this.model.children[0].rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) + Math.sin(t * 1.3 + b.unit.slot) * 0.35 + (1 - grow) * 6
    }
    this.badge.position.set(0, h + 0.2, 0)
    this.badge.material.opacity = grow
  }

  private attachModel(library: ArtLibrary): void {
    const template = library.model(this.creature)
    if (!template) return
    this.model = template.clone(true)
    this.group.add(this.model)
    this.sprite.visible = false
  }

  dispose(): void {
    this.group.removeFromParent()
    this.sprite.material.dispose()
    this.badge.material.dispose()
    this.badgeMap.dispose()
  }
}
