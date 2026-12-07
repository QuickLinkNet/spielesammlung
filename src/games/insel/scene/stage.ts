import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { SIZE } from '../model/island'

/** Bühne: Renderer, Kamera, Licht, schwebender Felsen, Wolken und Sterne. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200)
  readonly controls: OrbitControls
  private readonly hemi = new THREE.HemisphereLight('#fff6e0', '#7f9bd6', 1.5)
  private readonly sun = new THREE.DirectionalLight('#fff1d0', 2.1)
  private readonly clouds = new THREE.Group()
  private readonly stars: THREE.Points
  private readonly owned: { dispose: () => void }[] = []

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    // Pixeldichte begrenzen: auf Tablets spart das viel Rechenzeit, sieht kaum anders aus.
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.renderer.setClearColor(0x000000, 0)

    this.camera.position.set(9, 10.5, 11)
    this.controls = new OrbitControls(this.camera, canvas)
    Object.assign(this.controls, {
      enablePan: false, enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.7,
      minDistance: 9, maxDistance: 24, minPolarAngle: 0.45, maxPolarAngle: 1.2,
      autoRotate: true, autoRotateSpeed: 0.35,
    })
    this.controls.target.set(0, -0.4, 0)

    this.sun.position.set(6, 12, 5)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(1024, 1024)
    Object.assign(this.sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 })
    this.sun.shadow.bias = -0.002
    this.scene.add(this.hemi, this.sun)

    this.scene.add(this.rock())
    this.scene.add(this.clouds)
    this.makeClouds()
    this.stars = this.makeStars()
    this.scene.add(this.stars)
  }

  private keep<T extends { dispose: () => void }>(x: T): T {
    this.owned.push(x)
    return x
  }

  /** Erdschicht unter den Feldern + Felsspitze darunter: die Insel schwebt. */
  private rock(): THREE.Group {
    const g = new THREE.Group()
    const dirt = new THREE.Mesh(this.keep(new RoundedBoxGeometry(SIZE + 0.3, 0.7, SIZE + 0.3, 2, 0.2)),
      this.keep(new THREE.MeshLambertMaterial({ color: '#a8754a', flatShading: true })))
    dirt.position.y = -0.82
    dirt.receiveShadow = true
    const coneMat = this.keep(new THREE.MeshLambertMaterial({ color: '#8b7a9e', flatShading: true }))
    const cone = new THREE.Mesh(this.keep(new THREE.ConeGeometry(5.4, 4.2, 8, 3)), coneMat)
    cone.rotation.x = Math.PI
    cone.position.y = -3.2
    g.add(dirt, cone)
    for (const [x, z, s] of [[-3, 2, 0.9], [2.6, -2.2, 0.7], [3.2, 2.8, 0.55]]) {
      const tip = new THREE.Mesh(cone.geometry, coneMat)
      tip.rotation.x = Math.PI
      tip.scale.set(s * 0.3, s * 0.45, s * 0.3)
      tip.position.set(x, -1.6 - s * 0.9, z)
      g.add(tip)
    }
    return g
  }

  private makeClouds(): void {
    const geo = this.keep(new THREE.IcosahedronGeometry(1, 1))
    const mat = this.keep(new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true, transparent: true, opacity: 0.92 }))
    for (let k = 0; k < 6; k++) {
      const cloud = new THREE.Group()
      for (let p = 0; p < 4; p++) {
        const puff = new THREE.Mesh(geo, mat)
        puff.position.set(p * 0.9 - 1.4, Math.sin(p * 2) * 0.2, (p % 2) * 0.4)
        puff.scale.setScalar(0.7 + ((p * 37) % 5) * 0.12)
        cloud.add(puff)
      }
      const a = (k / 6) * Math.PI * 2
      cloud.userData = { a, r: 12 + (k % 3) * 2.5, y: -2.5 + (k % 3) * 2.2, speed: 0.02 + (k % 2) * 0.012 }
      cloud.scale.setScalar(0.8 + (k % 3) * 0.25)
      this.clouds.add(cloud)
    }
  }

  private makeStars(): THREE.Points {
    const pos: number[] = []
    for (let k = 0; k < 260; k++) {
      const a = Math.random() * Math.PI * 2, h = Math.random() * 0.9 + 0.05
      const r = 60
      pos.push(Math.cos(a) * r * Math.cos(h), Math.sin(h) * r - 6, Math.sin(a) * r * Math.cos(h))
    }
    const geo = this.keep(new THREE.BufferGeometry())
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    const mat = this.keep(new THREE.PointsMaterial({ color: '#fff8d6', size: 0.5, transparent: true, opacity: 0, depthWrite: false }))
    return new THREE.Points(geo, mat)
  }

  /** 0 = Tag, 1 = Nacht (weich überblendet). */
  setNight(k: number): void {
    this.hemi.intensity = THREE.MathUtils.lerp(1.5, 0.45, k)
    this.hemi.color.lerpColors(new THREE.Color('#fff6e0'), new THREE.Color('#9db2ff'), k)
    this.sun.intensity = THREE.MathUtils.lerp(2.1, 0.35, k)
    this.sun.color.lerpColors(new THREE.Color('#fff1d0'), new THREE.Color('#8fa7ff'), k)
    ;(this.stars.material as THREE.PointsMaterial).opacity = k
    this.clouds.children.forEach((c) => c.children.forEach((p) => {
      ;((p as THREE.Mesh).material as THREE.MeshLambertMaterial).opacity = 0.92 - k * 0.5
    }))
  }

  update(dt: number, t: number): void {
    for (const cloud of this.clouds.children) {
      const u = cloud.userData as { a: number; r: number; y: number; speed: number }
      u.a += u.speed * dt
      cloud.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t * 0.3 + u.r) * 0.2, Math.sin(u.a) * u.r)
      cloud.rotation.y = -u.a
    }
    this.stars.rotation.y = t * 0.004
    this.controls.update()
  }

  resize(w: number, h: number): void {
    this.renderer.setSize(w, h, false)
    const aspect = w / Math.max(1, h)
    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
    // Hochkant (Handy): Kamera weiter weg, damit die ganze Insel in die Breite passt.
    const distance = 17.8 * Math.max(1, 1.1 / aspect) ** 0.72
    this.controls.minDistance = distance * 0.55
    this.controls.maxDistance = distance * 1.4
    const dir = this.camera.position.clone().sub(this.controls.target).normalize()
    // Hochkant etwas steiler von oben – nutzt die Bildschirmhöhe besser.
    if (aspect < 0.9) dir.setY(Math.max(dir.y, 0.82)).normalize()
    this.camera.position.copy(this.controls.target).addScaledVector(dir, distance)
  }

  render(): void {
    this.renderer.render(this.scene, this.camera)
  }

  dispose(): void {
    this.controls.dispose()
    this.owned.forEach((x) => x.dispose())
    this.renderer.dispose()
    // Grafik-Kontext sofort zurückgeben – Browser erlauben nur wenige gleichzeitig.
    this.renderer.forceContextLoss()
  }
}
