import * as THREE from 'three'
import type { ItemId } from '../model/catalog'
import { glowTexture } from './textures'

/** Low-Poly-Dinge aus einfachen Formen. Geometrien + Materialien werden geteilt (wenig Speicher). */
const lambert = (color: string, extra: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra })

export const MAT = {
  trunk: lambert('#9a6a3e'),
  leaf: lambert('#5cbf4a'),
  leafLight: lambert('#7fd35a'),
  pine: lambert('#2f8f5b'),
  stem: lambert('#4f9a3a'),
  petals: ['#ff7aa8', '#ffd23f', '#b98cff', '#ff6b5e', '#ffffff'].map((c) => lambert(c)),
  center: lambert('#ffcf33'),
  mushStem: lambert('#fff5e6'),
  mushCap: lambert('#e5484d'),
  dot: lambert('#ffffff'),
  soil: lambert('#8a5a34'),
  carrot: lambert('#ff8a1f'),
  wall: lambert('#fff1d6'),
  roof: lambert('#e2574c'),
  door: lambert('#9a5b32'),
  stone: lambert('#a9a4b8'),
  stoneDark: lambert('#8b86a0'),
  post: lambert('#5b4a6e'),
  /** Fenster und Lampen leuchten nachts (emissiveIntensity wird überblendet). */
  window: lambert('#ffe59a', { emissive: '#ffcc55', emissiveIntensity: 0.15 }),
  lamp: lambert('#ffd27a', { emissive: '#ffb347', emissiveIntensity: 0.3 }),
}

const geo = {
  trunk: new THREE.CylinderGeometry(0.06, 0.09, 0.42, 6),
  crown: new THREE.IcosahedronGeometry(0.34, 0),
  crownSmall: new THREE.IcosahedronGeometry(0.22, 0),
  cone: (r: number, h: number) => new THREE.ConeGeometry(r, h, 7),
  stem: new THREE.CylinderGeometry(0.015, 0.015, 0.22, 4),
  petal: new THREE.SphereGeometry(0.07, 6, 4),
  center: new THREE.SphereGeometry(0.04, 6, 4),
  mushStem: new THREE.CylinderGeometry(0.05, 0.07, 0.18, 7),
  mushCap: new THREE.SphereGeometry(0.17, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2),
  dot: new THREE.SphereGeometry(0.025, 4, 3),
  soil: new THREE.BoxGeometry(0.78, 0.08, 0.78),
  carrotTop: new THREE.ConeGeometry(0.05, 0.16, 5),
  carrot: new THREE.ConeGeometry(0.045, 0.1, 5),
  wall: new THREE.BoxGeometry(0.6, 0.46, 0.52),
  roof: new THREE.ConeGeometry(0.52, 0.36, 4),
  door: new THREE.BoxGeometry(0.14, 0.24, 0.02),
  window: new THREE.BoxGeometry(0.12, 0.12, 0.02),
  chimney: new THREE.BoxGeometry(0.08, 0.18, 0.08),
  post: new THREE.CylinderGeometry(0.03, 0.04, 0.6, 6),
  lamp: new THREE.OctahedronGeometry(0.1, 0),
  rock: new THREE.DodecahedronGeometry(0.18, 0),
}
const pineCones = [geo.cone(0.36, 0.38), geo.cone(0.28, 0.34), geo.cone(0.19, 0.3)]

function mesh(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh {
  const out = new THREE.Mesh(g, m)
  out.position.set(x, y, z)
  out.castShadow = shadow
  return out
}

/** Zufall, der pro Feld gleich bleibt (Blumenfarben ändern sich nicht bei jedem Neuaufbau). */
const seeded = (seed: number) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)

const BUILD: Record<ItemId, (g: THREE.Group, rnd: () => number) => void> = {
  baum: (g) => {
    g.add(mesh(geo.trunk, MAT.trunk, 0, 0.21, 0))
    g.add(mesh(geo.crown, MAT.leaf, 0, 0.6, 0))
    g.add(mesh(geo.crownSmall, MAT.leafLight, 0.16, 0.78, 0.05))
  },
  tanne: (g) => {
    g.add(mesh(geo.trunk, MAT.trunk, 0, 0.15, 0))
    pineCones.forEach((cone, k) => g.add(mesh(cone, MAT.pine, 0, 0.38 + k * 0.22, 0)))
  },
  blume: (g, rnd) => {
    for (const [x, z] of [[-0.2, -0.12], [0.18, -0.18], [0.02, 0.2], [-0.15, 0.22]]) {
      g.add(mesh(geo.stem, MAT.stem, x, 0.11, z, false))
      const petals = MAT.petals[Math.floor(rnd() * MAT.petals.length)]
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2
        g.add(mesh(geo.petal, petals, x + Math.cos(a) * 0.06, 0.24, z + Math.sin(a) * 0.06, false))
      }
      g.add(mesh(geo.center, MAT.center, x, 0.26, z, false))
    }
  },
  pilz: (g) => {
    for (const [x, z, s] of [[-0.12, 0.05, 1], [0.17, -0.12, 0.7]]) {
      const m = new THREE.Group()
      m.add(mesh(geo.mushStem, MAT.mushStem, 0, 0.09, 0))
      m.add(mesh(geo.mushCap, MAT.mushCap, 0, 0.16, 0))
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4
        m.add(mesh(geo.dot, MAT.dot, Math.cos(a) * 0.1, 0.27, Math.sin(a) * 0.1, false))
      }
      m.position.set(x, 0, z)
      m.scale.setScalar(s)
      g.add(m)
    }
  },
  moehre: (g) => {
    g.add(mesh(geo.soil, MAT.soil, 0, 0.04, 0, false))
    for (const x of [-0.22, 0, 0.22]) {
      for (const z of [-0.18, 0.18]) {
        g.add(mesh(geo.carrot, MAT.carrot, x, 0.1, z, false))
        g.add(mesh(geo.carrotTop, MAT.stem, x, 0.2, z, false))
      }
    }
  },
  haus: (g) => {
    g.add(mesh(geo.wall, MAT.wall, 0, 0.23, 0))
    const roof = mesh(geo.roof, MAT.roof, 0, 0.64, 0)
    roof.rotation.y = Math.PI / 4
    g.add(roof)
    g.add(mesh(geo.chimney, MAT.roof, 0.16, 0.72, -0.08))
    g.add(mesh(geo.door, MAT.door, 0, 0.12, 0.27, false))
    g.add(mesh(geo.window, MAT.window, -0.18, 0.28, 0.27, false))
    g.add(mesh(geo.window, MAT.window, 0.18, 0.28, 0.27, false))
  },
  laterne: (g) => {
    g.add(mesh(geo.post, MAT.post, 0, 0.3, 0))
    g.add(mesh(geo.lamp, MAT.lamp, 0, 0.66, 0, false))
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), color: '#ffbe5c', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
    }))
    halo.position.y = 0.66
    halo.scale.setScalar(1.3)
    halo.userData.halo = true
    g.add(halo)
  },
  stein: (g) => {
    const a = mesh(geo.rock, MAT.stone, -0.08, 0.12, 0.02)
    a.scale.set(1.2, 0.9, 1)
    const b = mesh(geo.rock, MAT.stoneDark, 0.16, 0.08, -0.1)
    b.scale.setScalar(0.65)
    g.add(a, b)
  },
}

export function buildItem(item: ItemId, tileIndex: number): THREE.Group {
  const g = new THREE.Group()
  const rnd = seeded(tileIndex * 31 + item.length)
  BUILD[item](g, rnd)
  g.rotation.y = (rnd() - 0.5) * 0.6
  return g
}

export function disposeProps(): void {
  Object.values(geo).forEach((v) => v instanceof THREE.BufferGeometry && v.dispose())
  pineCones.forEach((g) => g.dispose())
  Object.values(MAT).forEach((m) => (Array.isArray(m) ? m.forEach((x) => x.dispose()) : m.dispose()))
}
