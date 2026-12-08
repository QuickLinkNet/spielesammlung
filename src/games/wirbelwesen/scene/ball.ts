import * as THREE from 'three'
import { BALL } from '../config/balance'
import type { Creature } from '../config/creatures'
import { ELEMENTS } from '../config/elements'

/** Öffnungswinkel der Schalen (rad) */
const SHELL_OPEN = 2.05
const R = BALL.closed / 100

/**
 * Klapp-Kugel: Unterschale mit Spieler-Band, 4 Deckel-Schalen, leuchtender Kern.
 * Beim Plopp klappen die Schalen auf und ein Leuchtring zeigt, wem das Wesen gehört.
 */
export class BallMesh {
  readonly group = new THREE.Group()
  readonly roll = new THREE.Group()
  private readonly petals: { pivot: THREE.Group; axis: THREE.Vector3 }[] = []
  private readonly core: THREE.Mesh
  private readonly ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
  private readonly glow: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>
  private readonly owned: { dispose: () => void }[] = []

  constructor(creature: Creature, color: string) {
    const e = ELEMENTS[creature.element]
    const keep = <T extends { dispose: () => void }>(x: T) => { this.owned.push(x); return x }
    this.group.add(this.roll)
    this.core = new THREE.Mesh(keep(new THREE.SphereGeometry(R * 0.84, 20, 14)), keep(new THREE.MeshBasicMaterial({ color: e.light, toneMapped: false })))
    // Schatten: dunkler Kern mit Leuchten in der Element-Farbe, damit die Kugel vor der lila Arena sichtbar bleibt
    const shell = keep(new THREE.MeshStandardMaterial({ color: e.core ?? e.color, roughness: 0.25, metalness: 0.25, side: THREE.DoubleSide,
      emissive: e.core ? e.color : '#000000', emissiveIntensity: e.core ? 0.35 : 0 }))
    const bowl = new THREE.Mesh(keep(new THREE.SphereGeometry(R, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), shell)
    bowl.castShadow = true
    const band = new THREE.Mesh(keep(new THREE.TorusGeometry(R * 1.01, 0.02, 6, 40)),
      keep(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.3 })))
    band.rotation.x = Math.PI / 2
    this.roll.add(this.core, bowl, band)

    const gap = 0.07
    for (let i = 0; i < 4; i++) {
      const m = i * Math.PI / 2 + Math.PI / 4, d = new THREE.Vector3(-Math.cos(m), 0, Math.sin(m))
      const pivot = new THREE.Group()
      pivot.position.copy(d).multiplyScalar(R)
      const leaf = new THREE.Mesh(keep(new THREE.SphereGeometry(R, 14, 7, m - Math.PI / 4 + gap, Math.PI / 2 - 2 * gap, 0.12, Math.PI / 2 - 0.12)), shell)
      leaf.position.copy(d).multiplyScalar(-R)
      leaf.castShadow = true
      pivot.add(leaf)
      this.roll.add(pivot)
      this.petals.push({ pivot, axis: new THREE.Vector3(d.z, 0, -d.x) })
    }

    // Leuchtring + Schein auf dem Boden: Besitzer + Fläche, an der man anstoßen kann
    this.ring = new THREE.Mesh(keep(new THREE.RingGeometry(0.78, 1, 40)),
      keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })))
    this.ring.rotation.x = -Math.PI / 2
    this.ring.position.y = -R + 0.012
    this.ring.scale.setScalar((BALL.closed + 4) / 100)
    this.glow = new THREE.Mesh(keep(new THREE.CircleGeometry(1, 40)), keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })))
    this.glow.rotation.x = -Math.PI / 2
    this.glow.position.y = -R + 0.01
    this.glow.scale.setScalar(BALL.open / 100)
    this.group.add(this.ring, this.glow)
  }

  /** Rollen: Drehung aus Strecke + Drall. */
  rolling(rot: number, dirSign: number, spin: number): void {
    this.roll.rotation.set(rot * dirSign, 0, spin * 0.6)
  }

  /** Aufploppen: k 0 → 1 (leicht überschwingend), pulsierender Ring. bloom > 1: Super-Plopp – die Blüte öffnet weiter. */
  popped(k: number, t: number, seed: number, dt: number, bloom = 1): void {
    const ease = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)
    this.roll.rotation.x *= 1 - Math.min(1, dt * 10)
    this.roll.rotation.z *= 1 - Math.min(1, dt * 10)
    for (const p of this.petals) p.pivot.setRotationFromAxisAngle(p.axis, Math.min(1.08, ease) * SHELL_OPEN * bloom)
    this.core.scale.setScalar(1 - 0.55 * k)
    this.core.position.y = -0.06 * k
    this.ring.scale.setScalar((BALL.closed + 4 + (BALL.open - BALL.closed) * k) / 100)
    this.glow.material.opacity = (0.12 + Math.sin(t * 3 + seed) * 0.06) * k
    this.ring.material.opacity = 0.65 + Math.sin(t * 3 + seed) * 0.25
  }

  dispose(): void {
    this.group.removeFromParent()
    this.owned.forEach((x) => x.dispose())
  }
}
