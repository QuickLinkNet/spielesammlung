import type { Creature } from '../config/creatures'
import { ELEMENTS } from '../config/elements'

const TAU = Math.PI * 2

/** Gezeichnetes Wesen (rundlich, große Augen, Element-Merkmal) – solange es kein gemaltes Bild gibt. */
function drawCreature(c: CanvasRenderingContext2D, creature: Creature, x: number, y: number, s: number): void {
  const e = ELEMENTS[creature.element]
  c.save()
  c.translate(x, y)
  if (creature.element === 'fire') {
    for (let k = -1; k <= 1; k++) {
      c.beginPath()
      c.moveTo(k * s * 0.45 - s * 0.22, -s * 0.6)
      c.quadraticCurveTo(k * s * 0.55, -s * (k ? 1.25 : 1.55), k * s * 0.45 + s * 0.22, -s * 0.6)
      c.fillStyle = k ? e.color : e.light
      c.fill()
    }
  }
  if (creature.element === 'plant') {
    c.fillStyle = e.light
    for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.35, -s * 0.95, s * 0.2, s * 0.45, k * 0.5, 0, TAU); c.fill() }
  }
  if (creature.element === 'water') {
    c.fillStyle = e.light
    c.beginPath(); c.moveTo(-s * 0.3, -s * 0.7); c.quadraticCurveTo(s * 0.1, -s * 1.5, s * 0.45, -s * 0.65); c.fill()
  }
  const g = c.createRadialGradient(-s * 0.3, -s * 0.4, s * 0.1, 0, 0, s)
  g.addColorStop(0, e.light)
  g.addColorStop(1, e.color)
  c.fillStyle = g
  c.beginPath(); c.ellipse(0, 0, s, s * 0.88, 0, 0, TAU); c.fill()
  c.fillStyle = e.color
  for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.45, s * 0.82, s * 0.25, s * 0.15, 0, 0, TAU); c.fill() }
  for (const k of [-1, 1]) {
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(k * s * 0.33, -s * 0.12, s * 0.22, s * 0.27, 0, 0, TAU); c.fill()
    c.fillStyle = '#1b1640'; c.beginPath(); c.arc(k * s * 0.3, -s * 0.07, s * 0.12, 0, TAU); c.fill()
    c.fillStyle = '#fff'; c.beginPath(); c.arc(k * s * 0.26, -s * 0.13, s * 0.045, 0, TAU); c.fill()
  }
  c.strokeStyle = '#1b1640'; c.lineWidth = s * 0.07; c.lineCap = 'round'
  c.beginPath(); c.arc(0, s * 0.22, s * 0.18, 0.2, Math.PI - 0.2); c.stroke()
  c.restore()
}

const cache = new Map<string, HTMLCanvasElement>()

/** Platzhalter-Bild (256 × 256), je Wesen nur einmal gezeichnet. */
export function placeholderCanvas(creature: Creature): HTMLCanvasElement {
  let canvas = cache.get(creature.id)
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    if (ctx) drawCreature(ctx, creature, 128, 150, 78)
    cache.set(creature.id, canvas)
  }
  return canvas
}
