import type { PlateKind } from '../config/elements'

/** Element-Zeichen als Canvas-Pfad (Platten, Abzeichen): Flamme, Blatt, Tropfen, Schild. */
export function glyphPath(c: CanvasRenderingContext2D, kind: PlateKind, s: number): void {
  c.beginPath()
  if (kind === 'fire') {
    c.moveTo(0, -s)
    c.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.8, s, 0, s)
    c.bezierCurveTo(-s * 0.8, s, -s * 0.9, -s * 0.1, -s * 0.2, -s * 0.4)
    c.quadraticCurveTo(-s * 0.1, s * 0.1, 0, -s)
  } else if (kind === 'plant') {
    c.ellipse(0, 0, s * 0.5, s, 0.6, 0, Math.PI * 2)
  } else if (kind === 'water') {
    c.moveTo(0, -s)
    c.bezierCurveTo(s * 0.2, -s * 0.4, s * 0.75, 0, s * 0.75, s * 0.35)
    c.arc(0, s * 0.35, s * 0.75, 0, Math.PI)
    c.bezierCurveTo(-s * 0.75, 0, -s * 0.2, -s * 0.4, 0, -s)
  } else {
    c.moveTo(0, -s)
    c.lineTo(s * 0.8, -s * 0.6)
    c.lineTo(s * 0.7, s * 0.3)
    c.lineTo(0, s)
    c.lineTo(-s * 0.7, s * 0.3)
    c.lineTo(-s * 0.8, -s * 0.6)
    c.closePath()
  }
}
