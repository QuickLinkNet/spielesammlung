// Bildschirm-Geometrie der Szene (SVG 400 × 300, Blick von hinten aufs Tor). Rein, ohne Imports.
import type { Outcome, Pitch, Shot } from './shot.ts'

export const VIEW = { w: 400, h: 300 }

export const PITCH: Pitch = { ballX: 200, ballY: 262, goalCenterX: 200, goalHalf: 120, goalBottom: 140, goalTop: 40 }

export const BALL_R = 17

/** Tor-Koordinaten → SVG */
export function toScreen(x: number, y: number): { x: number; y: number } {
  return { x: PITCH.goalCenterX + x * PITCH.goalHalf, y: PITCH.goalBottom - y * (PITCH.goalBottom - PITCH.goalTop) }
}

export interface BallPose { x: number; y: number; r: number }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => 1 - (1 - t) * (1 - t)

/** Ball im Flug (t = 0 … 1): wird kleiner (Perspektive) und steigt im Bogen. */
export function ballInFlight(shot: Shot, t: number): BallPose {
  const end = toScreen(shot.x, shot.y)
  const e = ease(t)
  // Kurve: seitlich erst Richtung Ziel, dann zur echten Ankunft
  const sideX = lerp(toScreen(shot.aimX, 0).x, end.x, e * e)
  const x = lerp(PITCH.ballX, sideX, e)
  const y = lerp(PITCH.ballY, end.y, e) - Math.sin(Math.PI * e) * 24 * shot.power
  return { x, y, r: lerp(BALL_R, BALL_R * 0.5, e) }
}

/** Wo der Ball nach dem Schuss liegen bleibt. */
export function ballAfter(shot: Shot, outcome: Outcome, keeperX: number): BallPose {
  const end = toScreen(shot.x, shot.y)
  const r = BALL_R * 0.5
  switch (outcome) {
    case 'tor': return { x: end.x, y: Math.min(PITCH.goalBottom - 6, end.y + 14), r: r * 0.9 }
    case 'gehalten': return { x: toScreen(keeperX, 0).x, y: PITCH.goalBottom + 24, r: r * 1.3 }
    case 'pfosten': return { x: end.x - Math.sign(shot.x) * 30, y: PITCH.goalBottom + 40, r: r * 1.4 }
    case 'daneben': return { x: end.x + Math.sign(shot.x) * 10, y: end.y, r: r * 0.8 }
  }
}
