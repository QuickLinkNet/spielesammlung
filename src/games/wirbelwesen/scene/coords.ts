import type * as THREE from 'three'
import { ARENA } from '../config/arena'

/** Welt (cm, y nach unten) ↔ 3D-Szene (Meter, Boden = y 0, z zur Kamera). */
export function place(target: THREE.Vector3, x: number, y: number, h = 0): THREE.Vector3 {
  return target.set((x - ARENA.x) / 100, h, (y - ARENA.y) / 100)
}

export function toWorld(v: THREE.Vector3): { x: number; y: number } {
  return { x: v.x * 100 + ARENA.x, y: v.z * 100 + ARENA.y }
}
