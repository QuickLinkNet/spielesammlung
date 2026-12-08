import * as THREE from 'three'
import type { Creature } from '../config/creatures'
import { creatureImageUrl, creatureModelUrl } from '../art'
import { placeholderCanvas } from '../art/placeholder'

export interface ArtEntry {
  texture: THREE.Texture
  /** Breite/Höhe des Bildes (wird nach dem Laden gesetzt) */
  aspect: number
}

/**
 * Bilder und 3D-Modelle der Wesen für die Arena – je Wesen einmal geladen, beim Aufräumen freigegeben.
 * Ein .glb wird nur geladen, wenn es im Ordner art/models liegt (sonst keine Anfrage, kein Fehler).
 */
export class ArtLibrary {
  private readonly entries = new Map<string, ArtEntry>()
  private readonly models = new Map<string, THREE.Group | null>()
  private disposed = false

  texture(creature: Creature): ArtEntry {
    const known = this.entries.get(creature.id)
    if (known) return known
    const url = creatureImageUrl(creature.id)
    const entry: ArtEntry = { texture: new THREE.CanvasTexture(placeholderCanvas(creature)), aspect: 1 }
    if (url) {
      // Platzhalter zeigen, bis das gemalte Bild da ist.
      new THREE.TextureLoader().load(url, (tex) => {
        if (this.disposed) { tex.dispose(); return }
        const img = tex.image as { width: number; height: number }
        tex.colorSpace = THREE.SRGBColorSpace
        entry.texture.dispose()
        entry.texture = tex
        entry.aspect = img.width / Math.max(1, img.height)
      })
    }
    entry.texture.colorSpace = THREE.SRGBColorSpace
    this.entries.set(creature.id, entry)
    return entry
  }

  /** Vorlage des 3D-Modells oder null (noch nicht geladen / gibt es nicht). */
  model(creature: Creature): THREE.Group | null {
    if (this.models.has(creature.id)) return this.models.get(creature.id) ?? null
    this.models.set(creature.id, null)
    const url = creatureModelUrl(creature.id)
    if (url) void this.loadModel(creature.id, url)
    return null
  }

  private async loadModel(id: string, url: string): Promise<void> {
    try {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
      const gltf = await new GLTFLoader().loadAsync(url)
      if (this.disposed) return
      this.models.set(id, normalize(gltf.scene))
    } catch {
      // Modell kaputt oder fehlt: das Bild bleibt.
    }
  }

  dispose(): void {
    this.disposed = true
    this.entries.forEach((e) => e.texture.dispose())
    this.models.forEach((m) => m?.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      ;(Array.isArray(o.material) ? o.material : [o.material]).forEach((mat: THREE.Material) => mat.dispose())
    }))
    this.entries.clear()
    this.models.clear()
  }
}

/** 1 Einheit hoch, Füße auf 0, mittig; children[0] = Drehgelenk. */
function normalize(root: THREE.Object3D): THREE.Group {
  root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true })
  const box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3())
  const k = 1 / Math.max(0.001, size.y)
  root.position.set(-center.x * k, -box.min.y * k, -center.z * k)
  root.scale.setScalar(k)
  const wrap = new THREE.Group(), turn = new THREE.Group()
  turn.add(root)
  wrap.add(turn)
  return wrap
}
