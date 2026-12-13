// Torschuss-Logik: rein und ohne Imports, damit sie direkt mit Node getestet werden kann.
//
// Tor-Koordinaten: x = -1 (linker Pfosten) … 1 (rechter Pfosten), y = 0 (Rasen) … 1 (Latte).

export type LevelId = 'leicht' | 'mittel' | 'profi'

export interface KeeperSkill {
  /** Halbe Breite, die der Torwart mit den Handschuhen abdeckt */
  reach: number
  /** Wie hoch er kommt (Torhöhe = 1) */
  height: number
  /** Wie schnell er zur Seite hechtet (Torbreiten je Sekunde) */
  speed: number
  /** Wie oft er überhaupt reagiert */
  diveChance: number
  /** Wie weit er hin und her läuft */
  sway: number
}

const SKILLS: Record<LevelId, KeeperSkill> = {
  leicht: { reach: 0.15, height: 0.45, speed: 0.8, diveChance: 0.25, sway: 0.45 },
  mittel: { reach: 0.19, height: 0.55, speed: 1.1, diveChance: 0.4, sway: 0.6 },
  profi: { reach: 0.23, height: 0.62, speed: 1.5, diveChance: 0.55, sway: 0.75 },
}

/** Mit jedem Tor wird der Torwart ein kleines bisschen besser – aber nie zu gut. */
export function keeperSkill(level: LevelId, goalsSoFar: number): KeeperSkill {
  const base = SKILLS[level]
  const boost = Math.min(goalsSoFar, 8) * 0.03
  return {
    ...base,
    reach: base.reach + boost * 0.5,
    speed: base.speed * (1 + boost),
    diveChance: Math.min(0.85, base.diveChance + boost),
  }
}

/** Torwart läuft gemütlich hin und her (t in Sekunden). */
export function keeperIdleX(t: number, skill: KeeperSkill): number {
  return Math.sin(t * 1.3) * skill.sway
}

export interface Shot {
  /** Wo der Ball ohne Kurve ankäme (darauf hechtet der Torwart) */
  aimX: number
  /** Wo er wirklich ankommt */
  x: number
  y: number
  /** 0 … 1 */
  power: number
}

export interface Point { x: number; y: number; t: number }

/** Bildschirm-Lage von Ball und Tor (SVG-Einheiten, y nach unten). */
export interface Pitch {
  ballX: number
  ballY: number
  goalCenterX: number
  /** Halbe Torbreite */
  goalHalf: number
  /** Unterkante (Torlinie) und Latte */
  goalBottom: number
  goalTop: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * Wisch → Schuss. Richtung = Ziel (Linie vom Start durch das Ende bis zur Torlinie),
 * Tempo = Stärke (höher + schwerer zu halten), Bogen = Kurve. null = kein Schuss (zu kurz / nach unten).
 */
export function shotFromSwipe(points: Point[], pitch: Pitch): Shot | null {
  if (points.length < 2) return null
  const a = points[0]
  const b = points[points.length - 1]
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (dy > -12 || Math.hypot(dx, dy) < 20) return null
  // Wo trifft die Wischlinie die Höhe der Tormitte?
  const midY = (pitch.goalBottom + pitch.goalTop) / 2
  const k = (midY - pitch.ballY) / dy
  const screenX = pitch.ballX + dx * k
  const aimX = clamp((screenX - pitch.goalCenterX) / pitch.goalHalf, -1.6, 1.6)
  const ms = Math.max(30, b.t - a.t)
  const speed = Math.hypot(dx, dy) / ms // SVG-Einheiten je ms
  const power = clamp((speed - 0.15) / 1.1, 0, 1)
  // Bogen: wie weit liegt der mittlere Punkt neben der geraden Linie (seitlich, normiert)
  const m = points[Math.floor(points.length / 2)]
  const len = Math.hypot(dx, dy)
  const side = ((m.x - a.x) * dy - (m.y - a.y) * dx) / len
  const curve = clamp(side / len, -0.5, 0.5)
  const x = clamp(aimX - curve * 0.6, -1.6, 1.6)
  const y = clamp(0.18 + power * 0.65, 0.12, 0.9)
  return { aimX, x, y, power }
}

/** Antippen im Tor = Schuss genau dorthin (mittlere Kraft). Außerhalb = null. */
export function shotFromTap(p: { x: number; y: number }, pitch: Pitch): Shot | null {
  const x = (p.x - pitch.goalCenterX) / pitch.goalHalf
  const y = (pitch.goalBottom - p.y) / (pitch.goalBottom - pitch.goalTop)
  if (Math.abs(x) > 1.3 || y < -0.2 || y > 1.3) return null
  const cx = clamp(x, -1, 1)
  return { aimX: cx, x: cx, y: clamp(y, 0.12, 0.9), power: 0.5 }
}

/** Flugzeit in Sekunden – fester Schuss = schneller da. */
export function flightTime(power: number): number {
  return 0.95 - power * 0.5
}

export type Outcome = 'tor' | 'gehalten' | 'pfosten' | 'daneben'

export interface ShotResult {
  outcome: Outcome
  /** Wo der Torwart am Ende steht (für die Hecht-Animation) */
  keeperX: number
  dived: boolean
  /** Zielscheibe getroffen (nur bei Tor) */
  bonus: boolean
}

export type Corner = -1 | 1

/** Mitte der leuchtenden Zielscheibe in der oberen Torecke. */
export function targetCenter(corner: Corner): { x: number; y: number } {
  return { x: corner * 0.72, y: 0.68 }
}

const POST = 0.1

export function resolveShot(shot: Shot, keeperX: number, skill: KeeperSkill, rand: () => number, bonusCorner: Corner | null = null): ShotResult {
  const ax = Math.abs(shot.x)
  if (ax > 1 + POST) return { outcome: 'daneben', keeperX, dived: false, bonus: false }
  if (ax > 1) return { outcome: 'pfosten', keeperX, dived: false, bonus: false }
  // Der Torwart sieht nur die Richtung – auf die Kurve fällt er herein.
  const dived = rand() < skill.diveChance
  let endX = keeperX
  if (dived) {
    const want = clamp(shot.aimX, -1, 1) - keeperX
    const step = skill.speed * flightTime(shot.power)
    endX = keeperX + clamp(want, -step, step)
  }
  const reach = skill.reach + (dived ? 0.12 : 0)
  if (Math.abs(shot.x - endX) < reach && shot.y < skill.height) {
    return { outcome: 'gehalten', keeperX: endX, dived, bonus: false }
  }
  let bonus = false
  if (bonusCorner !== null) {
    const c = targetCenter(bonusCorner)
    bonus = Math.hypot(shot.x - c.x, shot.y - c.y) < 0.32
  }
  return { outcome: 'tor', keeperX: endX, dived, bonus }
}

/** 1–3 Sterne nach Toren (Anteil an den Schüssen). */
export function starsFor(goals: number, shots: number): number {
  if (shots <= 0) return 1
  const share = goals / shots
  return share >= 0.7 ? 3 : share >= 0.4 ? 2 : 1
}

/** Gesäter Zufall (mulberry32) – gleiche Saat, gleiches Spiel. */
export function seededRandom(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
