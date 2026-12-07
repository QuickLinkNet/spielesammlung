import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { GroundId } from '../model/catalog'
import { SIZE } from '../model/island'
import type { Tile, Tiles } from '../model/island'
import { buildItem } from './props'
import type { Tweens } from './tweens'

const GROUND: Record<GroundId, { colors: string[]; top: number }> = {
  gras: { colors: ['#8fd36e', '#86cc66', '#97d978'], top: 0 },
  sand: { colors: ['#f4dfa0', '#efd795', '#f7e5ae'], top: -0.03 },
  wasser: { colors: ['#5cc6f2'], top: -0.16 },
}

const easeOutBack = (k: number) => 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2

export const tileCenter = (index: number): THREE.Vector3 =>
  new THREE.Vector3((index % SIZE) - (SIZE - 1) / 2, 0, Math.floor(index / SIZE) - (SIZE - 1) / 2)

/** Die 64 Felder: Boden-Klötzchen + Dinge darauf. Aktualisiert nur, was sich geändert hat. */
export class TileLayer {
  readonly group = new THREE.Group()
  /** Nur die Klötzchen – für das Antippen (Raycast) */
  readonly blocks: THREE.Mesh[] = []
  private readonly items: (THREE.Group | null)[] = []
  private current: Tiles = []
  private night = 0
  private readonly geo = new RoundedBoxGeometry(0.97, 0.5, 0.97, 2, 0.07)
  private readonly mats = new Map<string, THREE.MeshLambertMaterial>()
  private readonly water: THREE.MeshLambertMaterial

  private readonly tweens: Tweens

  constructor(tweens: Tweens) {
    this.tweens = tweens
    this.water = new THREE.MeshLambertMaterial({ color: GROUND.wasser.colors[0], transparent: true, opacity: 0.88, emissive: '#1b6fa8', emissiveIntensity: 0.15 })
    for (let i = 0; i < SIZE * SIZE; i++) {
      const block = new THREE.Mesh(this.geo, this.material('gras', i))
      block.position.copy(tileCenter(i)).setY(-0.25)
      block.receiveShadow = true
      block.userData.index = i
      this.blocks.push(block)
      this.items.push(null)
      this.group.add(block)
    }
  }

  private material(g: GroundId, index: number): THREE.MeshLambertMaterial {
    if (g === 'wasser') return this.water
    const colors = GROUND[g].colors
    const color = colors[(index * 7 + Math.floor(index / SIZE)) % colors.length]
    let m = this.mats.get(color)
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color, flatShading: true })
      this.mats.set(color, m)
    }
    return m
  }

  /** Neue Felder übernehmen; animate=false beim ersten Aufbau (kein Pop-Feuerwerk beim Laden). */
  set(tiles: Tiles, animate: boolean): number[] {
    const changed: number[] = []
    tiles.forEach((t, i) => {
      const old: Tile | undefined = this.current[i]
      if (old && old.g === t.g && old.i === t.i) return
      changed.push(i)
      if (!old || old.g !== t.g) this.setGround(i, t.g, animate)
      if (!old || old.i !== t.i) this.setItem(i, t, animate)
    })
    this.current = tiles
    return changed
  }

  private setGround(i: number, g: GroundId, animate: boolean): void {
    const block = this.blocks[i]
    block.material = this.material(g, i)
    const y = GROUND[g].top - 0.25
    if (!animate) {
      block.position.y = y
      return
    }
    const from = block.position.y
    this.tweens.add(0.35, (k) => {
      block.position.y = THREE.MathUtils.lerp(from, y, k) + Math.sin(k * Math.PI) * 0.12
    })
  }

  private setItem(i: number, t: Tile, animate: boolean): void {
    const old = this.items[i]
    if (old) {
      this.items[i] = null
      if (animate) {
        this.tweens.add(0.2, (k) => old.scale.setScalar(1 - k), () => this.group.remove(old))
      } else {
        this.group.remove(old)
      }
    }
    if (!t.i) return
    const item = buildItem(t.i, i)
    item.position.copy(tileCenter(i)).setY(GROUND[t.g].top)
    this.items[i] = item
    this.group.add(item)
    if (animate) {
      item.scale.setScalar(0.01)
      // Federnd aufpoppen (überschwingt leicht)
      this.tweens.add(0.45, (k) => item.scale.setScalar(Math.max(0.01, easeOutBack(k))))
    }
    this.glow(item)
  }

  private glow(item: THREE.Group): void {
    item.children.forEach((c) => {
      if (c.userData.halo) ((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = this.night * 0.9
    })
  }

  /** Laternen-Schein nachts. */
  setNight(k: number): void {
    this.night = k
    this.items.forEach((item) => item && this.glow(item))
  }

  update(t: number): void {
    this.water.emissiveIntensity = 0.12 + Math.sin(t * 1.6) * 0.05
  }

  dispose(): void {
    this.geo.dispose()
    this.water.dispose()
    this.mats.forEach((m) => m.dispose())
    this.items.forEach((g) => g?.traverse((o) => {
      if (o instanceof THREE.Sprite) o.material.dispose()
    }))
  }
}
