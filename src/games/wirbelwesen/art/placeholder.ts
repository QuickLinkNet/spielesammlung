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
  if (creature.element === 'earth') {
    c.fillStyle = e.light
    for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.35, -s * 0.95, s * 0.2, s * 0.45, k * 0.5, 0, TAU); c.fill() }
  }
  if (creature.element === 'water') {
    c.fillStyle = e.light
    c.beginPath(); c.moveTo(-s * 0.3, -s * 0.7); c.quadraticCurveTo(s * 0.1, -s * 1.5, s * 0.45, -s * 0.65); c.fill()
  }
  if (creature.element === 'wind') {
    // Segelohren
    for (const k of [-1, 1]) {
      c.fillStyle = e.color; c.beginPath(); c.ellipse(k * s * 0.42, -s * 1.0, s * 0.24, s * 0.55, k * 0.35, 0, TAU); c.fill()
      c.fillStyle = e.light; c.beginPath(); c.ellipse(k * s * 0.42, -s * 0.98, s * 0.12, s * 0.38, k * 0.35, 0, TAU); c.fill()
    }
  }
  if (creature.element === 'light') {
    // Fühler mit Leucht-Kugel
    c.strokeStyle = e.color; c.lineWidth = s * 0.08; c.lineCap = 'round'
    c.beginPath(); c.moveTo(0, -s * 0.8); c.quadraticCurveTo(s * 0.15, -s * 1.15, s * 0.05, -s * 1.3); c.stroke()
    const glow = c.createRadialGradient(s * 0.05, -s * 1.35, 0, s * 0.05, -s * 1.35, s * 0.32)
    glow.addColorStop(0, '#fff'); glow.addColorStop(0.5, e.light); glow.addColorStop(1, 'rgba(255, 246, 196, 0)')
    c.fillStyle = glow; c.beginPath(); c.arc(s * 0.05, -s * 1.35, s * 0.32, 0, TAU); c.fill()
  }
  if (creature.element === 'shadow') {
    // Fledermaus-Ohren
    c.fillStyle = e.core ?? e.color
    for (const k of [-1, 1]) {
      c.beginPath(); c.moveTo(k * s * 0.15, -s * 0.75); c.lineTo(k * s * 0.7, -s * 1.3); c.lineTo(k * s * 0.8, -s * 0.45); c.fill()
    }
  }
  const g = c.createRadialGradient(-s * 0.3, -s * 0.4, s * 0.1, 0, 0, s)
  g.addColorStop(0, e.light)
  g.addColorStop(1, e.core ?? e.color)
  c.fillStyle = g
  c.beginPath(); c.ellipse(0, 0, s, s * 0.88, 0, 0, TAU); c.fill()
  if (e.core) {
    // dunkler Kern, heller Leuchtrand
    c.strokeStyle = e.light; c.lineWidth = s * 0.07
    c.stroke()
  }
  if (creature.element === 'wind') {
    c.fillStyle = '#ff9ec366'
    for (const k of [-1, 1]) { c.beginPath(); c.arc(k * s * 0.55, s * 0.2, s * 0.16, 0, TAU); c.fill() }
  }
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
