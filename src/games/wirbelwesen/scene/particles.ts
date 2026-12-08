import * as THREE from 'three'
import { place } from './coords'

const COUNT = 240
const GRAVITY = 7

/** Funken: Plopp, Treffer an der Bande, gewonnene Platte. Feste Puffer – kein Speicher-Zuwachs. */
export class Particles {
  readonly points: THREE.Points
  private readonly pos = new Float32Array(COUNT * 3)
  private readonly col = new Float32Array(COUNT * 3)
  private readonly vel = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, z: 0, life: 0 }))
  private readonly geometry = new THREE.BufferGeometry()
  private readonly material = new THREE.PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  private readonly color = new THREE.Color()
  private readonly at = new THREE.Vector3()
  private next = 0

  constructor() {
    for (let i = 0; i < COUNT; i++) this.pos[i * 3 + 1] = -99
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.col, 3))
    this.points = new THREE.Points(this.geometry, this.material)
    this.points.frustumCulled = false
  }

  burst(x: number, y: number, color: string, n: number, h = 0.3): void {
    this.color.set(color)
    place(this.at, x, y, h)
    for (let k = 0; k < n; k++) {
      const i = this.next++ % COUNT, a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 2.5
      this.pos.set([this.at.x, this.at.y, this.at.z], i * 3)
      this.col.set([this.color.r, this.color.g, this.color.b], i * 3)
      Object.assign(this.vel[i], { x: Math.cos(a) * v, y: 1.5 + Math.random() * 2.5, z: Math.sin(a) * v, life: 0.6 + Math.random() * 0.5 })
    }
  }

  /** Ein Funke als Schweif hinter einer rollenden Kugel (Blitzstart): steigt kaum, verglüht schnell. */
  trail(x: number, y: number, color: string): void {
    this.color.set(color)
    place(this.at, x, y, 0.12)
    const i = this.next++ % COUNT
    this.pos.set([this.at.x + (Math.random() - 0.5) * 0.08, this.at.y, this.at.z + (Math.random() - 0.5) * 0.08], i * 3)
    this.col.set([this.color.r, this.color.g, this.color.b], i * 3)
    Object.assign(this.vel[i], { x: 0, y: 0.9 + Math.random() * 0.6, z: 0, life: 0.25 + Math.random() * 0.15 })
  }

  update(dt: number): void {
    let alive = false
    for (let i = 0; i < COUNT; i++) {
      const v = this.vel[i]
      if (v.life <= 0) continue
      alive = true
      v.life -= dt
      v.y -= GRAVITY * dt
      this.pos[i * 3] += v.x * dt
      this.pos[i * 3 + 1] += v.y * dt
      this.pos[i * 3 + 2] += v.z * dt
      if (v.life <= 0) this.pos[i * 3 + 1] = -99
    }
    if (alive) this.geometry.attributes.position.needsUpdate = true
  }

  dispose(): void {
    this.points.removeFromParent()
    this.geometry.dispose()
    this.material.dispose()
  }
}
