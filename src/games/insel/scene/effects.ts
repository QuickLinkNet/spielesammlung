import * as THREE from 'three'
import { glowTexture } from './textures'

interface Spark {
  sprite: THREE.Sprite
  vel: THREE.Vector3
  life: number
}

/** Funken beim Bauen (in der Farbe des Spielers) und Glühwürmchen in der Nacht. */
export class Effects {
  readonly group = new THREE.Group()
  private sparks: Spark[] = []
  private readonly pool: THREE.Sprite[] = []
  private readonly flies: THREE.Sprite[] = []

  private sprite(color: string): THREE.Sprite {
    const s = this.pool.pop() ?? new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }))
    s.material.color.set(color)
    s.material.opacity = 1
    s.visible = true
    this.group.add(s)
    return s
  }

  burst(at: THREE.Vector3, color: string, count = 10): void {
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2
      const sprite = this.sprite(k % 3 === 0 ? '#ffffff' : color)
      sprite.position.copy(at).setY(at.y + 0.3)
      sprite.scale.setScalar(0.28)
      this.sparks.push({ sprite, vel: new THREE.Vector3(Math.cos(a) * 1.6, 2.2 + Math.random() * 1.2, Math.sin(a) * 1.6), life: 1 })
    }
  }

  /** Nachts: so viele Glühwürmchen wie Laternen (höchstens 18). */
  setFireflies(count: number): void {
    while (this.flies.length < count) {
      const f = this.sprite('#d8ff6a')
      f.scale.setScalar(0.22)
      f.userData = { a: Math.random() * 6, r: 1 + Math.random() * 3, y: 0.4 + Math.random() * 1.2, s: 0.3 + Math.random() * 0.4 }
      this.flies.push(f)
    }
    while (this.flies.length > count) {
      const f = this.flies.pop()!
      f.visible = false
      this.group.remove(f)
      this.pool.push(f)
    }
  }

  update(dt: number, t: number): void {
    if (this.sparks.length) {
      const alive: Spark[] = []
      for (const s of this.sparks) {
        s.life -= dt * 1.4
        s.vel.y -= dt * 6
        s.sprite.position.addScaledVector(s.vel, dt)
        s.sprite.material.opacity = Math.max(0, s.life)
        if (s.life > 0) {
          alive.push(s)
        } else {
          s.sprite.visible = false
          this.group.remove(s.sprite)
          this.pool.push(s.sprite)
        }
      }
      this.sparks = alive
    }
    for (const f of this.flies) {
      const u = f.userData as { a: number; r: number; y: number; s: number }
      u.a += dt * u.s
      f.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t * 2 + u.r) * 0.3, Math.sin(u.a * 1.3) * u.r)
      f.material.opacity = 0.5 + Math.sin(t * 5 + u.r * 3) * 0.5
    }
  }

  dispose(): void {
    ;[...this.pool, ...this.flies, ...this.sparks.map((s) => s.sprite)].forEach((s) => s.material.dispose())
  }
}
