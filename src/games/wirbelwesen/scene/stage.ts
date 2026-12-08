import * as THREE from 'three'
import { ARENA, LAUNCH } from '../config/arena'
import { place } from './coords'
import { floorTexture } from './textures'

const R = ARENA.radius / 100
/** Zeitlupe: wie weit die Kamera zum Ball rückt (Anteil) und wie stark sie zoomt */
const FOCUS_PULL = 0.45
const FOCUS_ZOOM = 0.28

/** Bühne: Renderer, Kamera, Licht, Schale mit Goldrand, Startplätze mit Schleuder-Pfosten. */
export class ArenaStage {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  /** Schleuder-Pfosten je Seite (links, rechts) – Ankerpunkte fürs Gummiband */
  readonly posts: [THREE.Vector3, THREE.Vector3][] = []
  private readonly glowRing: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>
  private readonly owned: { dispose: () => void }[] = []
  private readonly target = new THREE.Vector3()
  /** Punkt, auf den die Kamera schaut (Boden) */
  private readonly lookAt = new THREE.Vector3()
  private ratio = Math.min(window.devicePixelRatio || 1, 1.5)

  get pixelRatio(): number {
    return this.ratio
  }

  constructor(canvas: HTMLCanvasElement, colors: [string, string]) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    // Pixeldichte begrenzen: auf Tablets spart das viel Rechenzeit, sieht kaum anders aus.
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.1
    this.renderer.setClearColor(0x000000, 0)

    const sun = new THREE.DirectionalLight(0xffffff, 2)
    sun.position.set(-3, 9, 4)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 })
    this.scene.add(new THREE.HemisphereLight(0xc4ccff, 0x2a1d55, 1), sun)
    colors.forEach((c, side) => {
      const l = new THREE.PointLight(c, 25, 12)
      l.position.set(side ? 4 : -4, 2, side ? -3 : 3)
      this.scene.add(l)
    })

    const floorMap = this.keep(floorTexture())
    const side = this.keep(new THREE.MeshStandardMaterial({ color: 0x2a2670, roughness: 0.6 }))
    const top = this.keep(new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.75 }))
    const floor = new THREE.Mesh(this.keep(new THREE.CylinderGeometry(R, R + 0.1, 0.3, 72)), [side, top, side])
    floor.position.y = -0.15
    floor.receiveShadow = true
    const rim = new THREE.Mesh(this.keep(new THREE.TorusGeometry(R + 0.05, 0.13, 12, 96)),
      this.keep(new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 0.85, roughness: 0.3, emissive: 0x6a4500, emissiveIntensity: 0.4 })))
    rim.rotation.x = Math.PI / 2
    rim.position.y = 0.05
    rim.castShadow = true
    this.glowRing = new THREE.Mesh(this.keep(new THREE.TorusGeometry(R - 0.12, 0.025, 6, 96)), this.keep(new THREE.MeshBasicMaterial({ color: 0x8fd8ff })))
    this.glowRing.rotation.x = Math.PI / 2
    this.glowRing.position.y = 0.02
    this.scene.add(floor, rim, this.glowRing)
    this.buildLaunchPads(colors)
  }

  private keep<T extends { dispose: () => void }>(x: T): T {
    this.owned.push(x)
    return x
  }

  private buildLaunchPads(colors: [string, string]): void {
    const padGeo = this.keep(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 40))
    const postGeo = this.keep(new THREE.SphereGeometry(0.08, 16, 12))
    const gold = this.keep(new THREE.MeshStandardMaterial({ color: 0xffcf5a, metalness: 0.7, roughness: 0.3, emissive: 0x6a4500 }))
    LAUNCH.forEach((at, side) => {
      const pad = new THREE.Mesh(padGeo, this.keep(new THREE.MeshStandardMaterial({ color: 0x1d1a52, emissive: colors[side], emissiveIntensity: 0.3 })))
      place(pad.position, at.x, at.y, 0.03)
      this.scene.add(pad)
      const back = side ? -8 : 8
      const pair = [-1, 1].map((k) => {
        const post = new THREE.Mesh(postGeo, gold)
        place(post.position, at.x + k * 48, at.y + back, 0.12)
        this.scene.add(post)
        return post.position
      }) as [THREE.Vector3, THREE.Vector3]
      this.posts.push(pair)
    })
  }

  /** Kamera so, dass die ganze Schale passt – hochkant (Handy) steiler von oben. */
  resize(w: number, h: number): void {
    this.renderer.setSize(w, h, false)
    const a = w / Math.max(1, h)
    this.camera.aspect = a
    // Abstand: Höhe passt (Erfahrungswerte) und die ganze Breite samt Goldrand passt (schmale Handys).
    const tanHalfWidth = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * a
    const fitWidth = ((R + 0.3) / tanHalfWidth) * 1.04
    const need = Math.max(a < 1.15 ? (a < 0.8 ? 7.6 : 9.6) / a : 8.6, fitWidth)
    const steep = a < 0.8 ? 0.93 : 0.82, back = a < 0.8 ? 0.38 : 0.62
    this.camera.position.set(0, need * steep, need * back)
    this.lookAt.set(0, 0, a < 0.8 ? 0.15 : 0.35)
    this.camera.lookAt(this.lookAt)
    this.camera.updateProjectionMatrix()
  }

  /** Langsames Gerät: mit weniger Pixeln rechnen (1.5 → 1 → 0.75). false = schon ganz unten. */
  lowerResolution(): boolean {
    if (this.ratio <= 0.75) return false
    this.ratio = this.ratio > 1 ? 1 : 0.75
    this.renderer.setPixelRatio(this.ratio) // setzt die Größe gleich neu
    return true
  }

  /**
   * shake > 0: Kamera wackelt (Treffer, Kampf). focus: Zeitlupe – Kamera rückt um k (0 … 1) näher an (x, y) heran.
   */
  render(t: number, shake: number, focus: { x: number; y: number; k: number } | null = null): void {
    this.glowRing.material.color.setHSL(0.55 + Math.sin(t) * 0.05, 1, 0.7)
    const base = this.camera.position.clone()
    if (shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * shake * 0.4
      this.camera.position.y += (Math.random() - 0.5) * shake * 0.4
    }
    if (focus) {
      // schieben statt drehen: Blickrichtung bleibt, das Ziel wandert zur Bildmitte, dazu etwas Zoom
      place(this.target, focus.x, focus.y)
      const k = focus.k * FOCUS_PULL
      this.camera.position.x += (this.target.x - this.lookAt.x) * k
      this.camera.position.z += (this.target.z - this.lookAt.z) * k
      this.camera.zoom = 1 + focus.k * FOCUS_ZOOM
      this.camera.updateProjectionMatrix()
    }
    this.renderer.render(this.scene, this.camera)
    this.camera.position.copy(base)
    if (focus) {
      this.camera.zoom = 1
      this.camera.updateProjectionMatrix()
    }
  }

  dispose(): void {
    this.owned.forEach((x) => x.dispose())
    this.renderer.dispose()
    // Grafik-Kontext sofort zurückgeben – Browser erlauben nur wenige gleichzeitig.
    this.renderer.forceContextLoss()
  }
}
