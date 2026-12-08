import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { PLATE_SIZE } from '../config/arena'
import { SCORING } from '../config/balance'
import { styleOf } from '../config/elements'
import type { Plate } from '../model/types'
import { place } from './coords'
import { plateTexture } from './textures'

interface PlateMesh {
  mesh: THREE.Mesh
  top: THREE.MeshStandardMaterial
  side: THREE.MeshStandardMaterial
  map: THREE.Texture
}

/**
 * Die fünf Kraftplatten: leuchten, wenn ein Wesen darauf steht; verschwinden, wenn vergeben.
 * Element-Platten des eigenen Anführers tragen ein Fähnchen in der Teamfarbe.
 */
export class PlateLayer {
  readonly group = new THREE.Group()
  private readonly meshes = new Map<Plate, PlateMesh>()
  private readonly geometry = new RoundedBoxGeometry(PLATE_SIZE.w / 100, 0.09, PLATE_SIZE.h / 100, 3, 0.04)

  constructor(plates: readonly Plate[], colors: [string, string]) {
    for (const plate of plates) {
      const e = styleOf(plate.kind)
      const label = plate.kind === 'shield' ? `+${SCORING.shieldBonus} Schild` : `+${SCORING.plateBonus}`
      const map = plateTexture(plate.kind, label, plate.leader === null ? null : colors[plate.leader])
      const side = new THREE.MeshStandardMaterial({ color: e.color, emissive: e.color, emissiveIntensity: 0.4 })
      const top = new THREE.MeshStandardMaterial({ map, emissive: e.color, emissiveIntensity: 0.03, roughness: 0.5 })
      const mesh = new THREE.Mesh(this.geometry, [side, side, top, side, side, side])
      place(mesh.position, plate.x, plate.y, 0.05)
      mesh.receiveShadow = true
      this.group.add(mesh)
      this.meshes.set(plate, { mesh, top, side, map })
    }
  }

  /** Vergebene Platten entfernen; besetzte leuchten stärker. */
  update(t: number, occupied: ReadonlySet<Plate>): void {
    for (const [plate, m] of this.meshes) {
      if (plate.wonBy !== null) {
        this.remove(plate, m)
        continue
      }
      m.top.emissiveIntensity = 0.03 + Math.sin(t * 2 + plate.id) * 0.03 + (occupied.has(plate) ? 0.25 : 0)
    }
  }

  private remove(plate: Plate, m: PlateMesh): void {
    this.group.remove(m.mesh)
    m.top.dispose()
    m.side.dispose()
    m.map.dispose()
    this.meshes.delete(plate)
  }

  dispose(): void {
    for (const [plate, m] of this.meshes) this.remove(plate, m)
    this.geometry.dispose()
  }
}
