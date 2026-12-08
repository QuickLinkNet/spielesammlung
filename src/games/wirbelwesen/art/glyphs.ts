import type { PlateKind } from '../config/elements'

/** Ellipse als eigener Teil-Pfad (ohne Verbindungslinie zum vorigen Punkt). */
function blob(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0): void {
  c.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot))
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
}

/** Stern mit `points` Zacken (Radien abwechselnd aus `radii`), als eigener Teil-Pfad. */
function star(c: CanvasRenderingContext2D, x: number, y: number, radii: number[], points: number): void {
  for (let k = 0; k < points; k++) {
    const a = (k * Math.PI * 2) / points - Math.PI / 2, r = radii[k % radii.length]
    if (k === 0) c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
    else c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  c.closePath()
}

/** Mondsichel (offen nach rechts) um (x, y) mit Außenradius R. */
function crescent(c: CanvasRenderingContext2D, x: number, y: number, R: number): void {
  const d = R * 0.53, r = R * 0.82
  const ix = (R * R - r * r + d * d) / (2 * d), iy = Math.sqrt(Math.max(0, R * R - ix * ix))
  const t1 = Math.atan2(iy, ix), t2 = Math.atan2(iy, ix - d)
  c.moveTo(x + ix, y - iy)
  c.arc(x, y, R, -t1, t1, true)
  c.arc(x + d, y, r, t2, -t2, false)
  c.closePath()
}

/**
 * Element-Zeichen als Canvas-Pfad (Platten, Abzeichen, Platzhalter) – eigene Formen, ohne Schrift:
 * Flamme · Keimling auf Kiesel · Tropfen · Funkelstern · Mondsichel mit Stern · Schwung-Linien mit Wölkchen · Schild.
 */
export function glyphPath(c: CanvasRenderingContext2D, kind: PlateKind, s: number): void {
  c.beginPath()
  if (kind === 'fire') {
    c.moveTo(0, -s)
    c.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.8, s, 0, s)
    c.bezierCurveTo(-s * 0.8, s, -s * 0.9, -s * 0.1, -s * 0.2, -s * 0.4)
    c.quadraticCurveTo(-s * 0.1, s * 0.1, 0, -s)
  } else if (kind === 'earth') {
    blob(c, 0, s * 0.62, s * 0.78, s * 0.38)
    c.rect(-s * 0.08, -s * 0.35, s * 0.16, s * 0.8)
    blob(c, -s * 0.38, -s * 0.4, s * 0.42, s * 0.22, -0.55)
    blob(c, s * 0.4, -s * 0.55, s * 0.46, s * 0.24, 0.5)
  } else if (kind === 'water') {
    c.moveTo(0, -s)
    c.bezierCurveTo(s * 0.2, -s * 0.4, s * 0.75, 0, s * 0.75, s * 0.35)
    c.arc(0, s * 0.35, s * 0.75, 0, Math.PI)
    c.bezierCurveTo(-s * 0.75, 0, -s * 0.2, -s * 0.4, 0, -s)
  } else if (kind === 'light') {
    star(c, 0, 0, [s, s * 0.24, s * 0.58, s * 0.24], 16)
  } else if (kind === 'shadow') {
    crescent(c, -s * 0.12, s * 0.05, s * 0.88)
    star(c, s * 0.55, -s * 0.55, [s * 0.34, s * 0.12], 8)
  } else if (kind === 'wind') {
    blob(c, -s * 0.38, -s * 0.5, s * 0.3, s * 0.3)
    blob(c, s * 0.02, -s * 0.66, s * 0.38, s * 0.38)
    blob(c, s * 0.42, -s * 0.48, s * 0.28, s * 0.28)
    c.roundRect(-s * 0.66, -s * 0.48, s * 1.36, s * 0.3, s * 0.15)
    c.roundRect(-s * 0.95, s * 0.02, s * 1.45, s * 0.2, s * 0.1)
    c.roundRect(-s * 0.55, s * 0.4, s * 1.5, s * 0.2, s * 0.1)
    c.roundRect(-s * 0.95, s * 0.78, s * 1.05, s * 0.2, s * 0.1)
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
