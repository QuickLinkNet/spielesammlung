import * as THREE from 'three'
import { findCreature } from '../model/catalog'
import type { Creature } from '../model/catalog'
import type { Tiles } from '../model/island'
import { homeTile, nextStep } from '../model/residents'
import { tileCenter } from './tiles'
import { blobTexture, emojiTexture } from './textures'
import type { Tweens } from './tweens'

const SIZE_BY_HABITAT = { land: 0.78, wasser: 0.7, luft: 0.5, hochsitz: 0.62 }

interface Critter {
  creature: Creature
  sprite: THREE.Sprite
  shadow: THREE.Mesh
  tile: number
  from: THREE.Vector3
  to: THREE.Vector3
  hop: number
  wait: number
  phase: number
  /** Antippen: kleiner Freudensprung */
  joy: number
  /** Höhe beim Ankommen (fällt vom Himmel) */
  drop: number
  squash: number
}

/** Sticker-Tiere auf der Insel: hüpfen herum, schwimmen, flattern, sitzen auf Bäumen. */
export class Critters {
  readonly group = new THREE.Group()
  private list: Critter[] = []
  private tiles: Tiles = []
  private readonly shadowGeo = new THREE.PlaneGeometry(1, 1)
  private readonly shadowMat = new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false })

  private readonly tweens: Tweens

  constructor(tweens: Tweens) {
    this.tweens = tweens
  }

  private groundY(tile: number, c: Creature): number {
    const t = this.tiles[tile]
    if (c.habitat === 'luft') return 0.9
    if (c.habitat === 'hochsitz') return t?.i === 'tanne' ? 1.02 : 0.95
    if (t?.g === 'wasser') return -0.16
    return t?.g === 'sand' ? -0.03 : 0
  }

  private spot(tile: number, c: Creature): THREE.Vector3 {
    const p = tileCenter(tile)
    const jitter = c.habitat === 'hochsitz' ? 0 : 0.18
    p.x += (Math.random() - 0.5) * jitter
    p.z += (Math.random() - 0.5) * jitter
    p.y = this.groundY(tile, c)
    return p
  }

  /** Bewohner abgleichen. arrive=true: Neue fallen mit Plopp vom Himmel. */
  set(ids: string[], tiles: Tiles, arrive: boolean): void {
    this.tiles = tiles
    const wanted = new Set(ids)
    for (const c of this.list.filter((x) => !wanted.has(x.creature.id))) this.leave(c)
    this.list = this.list.filter((x) => wanted.has(x.creature.id))
    for (const id of ids) {
      if (this.list.some((x) => x.creature.id === id)) continue
      const creature = findCreature(id)
      if (creature) this.list.push(this.spawn(creature, arrive))
    }
    // Feld ist weg (z. B. Teich zugeschüttet)? Dann zum neuen Lieblingsplatz.
    for (const c of this.list) {
      if (!this.okHere(c.creature, c.tile)) this.moveTo(c, homeTile(c.creature, tiles))
    }
  }

  private okHere(creature: Creature, tile: number): boolean {
    const t = this.tiles[tile]
    if (!t) return false
    if (creature.habitat === 'wasser') return t.g === 'wasser'
    if (creature.habitat === 'hochsitz') return t.i === 'tanne' || t.i === 'baum'
    if (creature.habitat === 'luft') return true
    return t.g !== 'wasser' && !(t.i && ['baum', 'tanne', 'haus', 'stein'].includes(t.i))
  }

  private spawn(creature: Creature, arrive: boolean): Critter {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(creature.emoji), transparent: true, alphaTest: 0.05 }))
    const size = SIZE_BY_HABITAT[creature.habitat]
    sprite.scale.setScalar(size)
    sprite.center.set(0.5, 0.05)
    sprite.userData.creature = creature.id
    const shadow = new THREE.Mesh(this.shadowGeo, this.shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.scale.setScalar(size * 0.75)
    const tile = homeTile(creature, this.tiles)
    const at = this.spot(tile, creature)
    const c: Critter = { creature, sprite, shadow, tile, from: at.clone(), to: at.clone(), hop: 1, wait: 1 + Math.random() * 2, phase: Math.random() * 6, joy: 0, drop: 0, squash: 0 }
    sprite.position.copy(at)
    this.group.add(sprite, shadow)
    if (arrive) {
      // Vom Himmel plumpsen und zweimal nachfedern
      c.drop = 6
      this.tweens.add(1.1, (k) => {
        c.drop = k < 0.55 ? (1 - (k / 0.55) ** 2) * 6 : Math.abs(Math.sin(((k - 0.55) / 0.45) * Math.PI * 2)) * 0.7 * (1 - k)
        c.squash = k > 0.55 && k < 0.68 ? 1 : 0
      }, () => { c.drop = 0; c.squash = 0 })
    }
    return c
  }

  private leave(c: Critter): void {
    const start = c.sprite.position.clone()
    this.tweens.add(0.8, (k) => {
      c.sprite.position.y = start.y + k * 3
      c.sprite.material.opacity = 1 - k
    }, () => {
      this.group.remove(c.sprite, c.shadow)
      c.sprite.material.dispose()
    })
  }

  private moveTo(c: Critter, tile: number): void {
    c.from.copy(c.sprite.position)
    c.to.copy(this.spot(tile, c.creature))
    c.tile = tile
    c.hop = 0
  }

  /** Antippen eines Tiers → Freudensprung; liefert die Tier-ID. */
  hit(raycaster: THREE.Raycaster): string | null {
    const hits = raycaster.intersectObjects(this.list.map((c) => c.sprite), false)
    const id = hits[0]?.object.userData.creature as string | undefined
    const c = this.list.find((x) => x.creature.id === id)
    if (c) c.joy = 1
    return id ?? null
  }

  update(dt: number, t: number): void {
    for (const c of this.list) {
      const { habitat } = c.creature
      if (c.hop < 1) {
        c.hop = Math.min(1, c.hop + dt * (habitat === 'luft' ? 0.6 : 1.6))
        c.sprite.position.lerpVectors(c.from, c.to, c.hop)
        if (habitat === 'land') c.sprite.position.y += Math.sin(c.hop * Math.PI) * 0.35
      } else if ((c.wait -= dt) <= 0) {
        c.wait = habitat === 'hochsitz' ? 6 + Math.random() * 8 : 1.2 + Math.random() * 2.5
        this.moveTo(c, nextStep(c.creature, this.tiles, c.tile, Math.random))
      }
      const s = SIZE_BY_HABITAT[habitat]
      let bob = 0
      if (habitat === 'luft') bob = Math.sin(t * 3 + c.phase) * 0.12
      if (habitat === 'wasser') bob = Math.sin(t * 2 + c.phase) * 0.03
      // Fisch springt ab und zu aus dem Wasser
      if (c.creature.id === 'fisch') bob = Math.max(0, Math.sin(t * 0.9 + c.phase)) ** 8 * 0.9
      if (c.joy > 0) {
        c.joy = Math.max(0, c.joy - dt * 1.8)
        bob += Math.sin(c.joy * Math.PI) * 0.6
      }
      c.sprite.position.y = (c.hop < 1 ? c.sprite.position.y : c.to.y) + bob + c.drop
      const breathe = 1 + Math.sin(t * 4 + c.phase) * 0.03
      c.sprite.scale.set(s * (1 + c.squash * 0.25), s * breathe * (1 - c.squash * 0.2), 1)
      c.shadow.position.set(c.sprite.position.x, this.groundY(c.tile, { ...c.creature, habitat: 'land' }) + 0.02, c.sprite.position.z)
      c.shadow.visible = habitat !== 'wasser'
    }
  }

  dispose(): void {
    this.list.forEach((c) => c.sprite.material.dispose())
    this.shadowGeo.dispose()
    this.shadowMat.dispose()
  }
}
