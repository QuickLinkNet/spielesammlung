import * as THREE from 'three'
import type { Creature } from '../config/creatures'
import { ELEMENTS, styleOf } from '../config/elements'
import type { PlateKind } from '../config/elements'
import { glyphPath } from '../art/glyphs'

const FONT = 'Nunito, ui-rounded, system-ui, sans-serif'

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D fehlt')
  return [c, ctx]
}

function texture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Boden der Schale: Verlauf mit Ringen und Strahlen. */
export function floorTexture(): THREE.CanvasTexture {
  const [c, x] = canvas(512, 512)
  const g = x.createRadialGradient(256, 256, 20, 256, 256, 256)
  g.addColorStop(0, '#5f63d6')
  g.addColorStop(0.7, '#3a3a9e')
  g.addColorStop(1, '#25236b')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 512)
  x.strokeStyle = '#ffffff22'
  x.lineWidth = 2
  for (let r = 45; r < 256; r += 42) { x.beginPath(); x.arc(256, 256, r, 0, Math.PI * 2); x.stroke() }
  x.strokeStyle = '#ffffff10'
  for (let a = 0; a < 16; a++) {
    x.beginPath(); x.moveTo(256, 256); x.lineTo(256 + Math.cos(a * 0.3927) * 256, 256 + Math.sin(a * 0.3927) * 256); x.stroke()
  }
  return texture(c)
}

/** Fähnchen in Teamfarbe (Platte des eigenen Anführers) – Besitz nur als Fähnchen, nie als Füllung. */
function pennant(x: CanvasRenderingContext2D, color: string): void {
  x.save()
  x.translate(26, 22)
  x.fillStyle = '#fff'
  x.fillRect(0, 0, 5, 44)
  x.fillStyle = color
  x.strokeStyle = '#fff'
  x.lineWidth = 3
  x.beginPath(); x.moveTo(5, 2); x.lineTo(38, 12); x.lineTo(5, 24); x.closePath(); x.fill(); x.stroke()
  x.restore()
}

/** Oberseite einer Kraftplatte: Element-Farbe (Schatten: dunkler Kern, heller Rand), Zeichen, Bonus, ggf. Team-Fähnchen. */
export function plateTexture(kind: PlateKind, label: string, flag: string | null = null): THREE.CanvasTexture {
  const [c, x] = canvas(256, 180), e = styleOf(kind)
  const g = x.createLinearGradient(0, 0, 0, 180)
  g.addColorStop(0, e.core ?? e.color)
  g.addColorStop(1, e.core ? e.color : e.light)
  x.fillStyle = g
  x.fillRect(0, 0, 256, 180)
  x.strokeStyle = e.core ? e.light : '#fff'
  x.lineWidth = e.core ? 10 : 7
  x.strokeRect(9, 9, 238, 162)
  if (flag) pennant(x, flag)
  x.save(); x.translate(128, 66); x.fillStyle = e.core ? e.light : '#fff'; x.shadowColor = '#0006'; x.shadowBlur = 8; glyphPath(x, kind, 36); x.fill(); x.restore()
  x.fillStyle = '#fff'
  x.font = `900 32px ${FONT}`
  x.textAlign = 'center'
  x.shadowColor = '#0008'
  x.shadowBlur = 6
  x.fillText(label, 128, 152)
  const t = texture(c)
  t.anisotropy = 4
  return t
}

/** Schild über einem Wesen: Element + Kampfwert. */
export function badgeTexture(creature: Creature): THREE.CanvasTexture {
  const [c, x] = canvas(160, 64), e = ELEMENTS[creature.element]
  x.fillStyle = '#130f3bee'
  x.beginPath(); x.roundRect(4, 8, 152, 48, 24); x.fill()
  x.strokeStyle = e.color
  x.lineWidth = 4
  x.stroke()
  x.save(); x.translate(32, 32); x.fillStyle = e.light; glyphPath(x, creature.element, 13); x.fill(); x.restore()
  x.fillStyle = '#fff'
  x.font = `900 34px ${FONT}`
  x.fillText(String(creature.kraft), 54, 44)
  return texture(c)
}
