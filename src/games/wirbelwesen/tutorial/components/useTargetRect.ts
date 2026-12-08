import { useEffect, useState } from 'react'
import { PLATE_SIZE } from '../../config/arena'
import type { MatchState } from '../../model/types'
import type { Projector } from '../../scene/ArenaScene'
import { MY_LAUNCH } from '../setup'
import type { Gesture, Target } from '../types'

export interface Rect { x: number; y: number; w: number; h: number }
export interface Point { x: number; y: number }

/** Wo die Geister-Hand startet und hinzieht (Bildschirm-Pixel). */
export interface HandPath { from: Point; to: Point }

export interface Arena {
  projector: { current: Projector | null }
  state: MatchState
}

const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1)

const fieldBox = () => document.querySelector('[data-tut="feld"]')?.getBoundingClientRect() ?? null

/** Welt-Punkt → Bildschirm (über die Arena-Leinwand). */
function toScreen(arena: Arena | null, x: number, y: number): Point | null {
  const box = fieldBox(), p = arena?.projector.current?.(x, y)
  return box && p ? { x: box.left + p.x, y: box.top + p.y } : null
}

function worldRect(arena: Arena | null, x: number, y: number, w: number, h: number): Rect | null {
  const c = toScreen(arena, x, y), r = toScreen(arena, x + w / 2, y), b = toScreen(arena, x, y + h / 2)
  if (!c || !r || !b) return null
  const hw = Math.abs(r.x - c.x) + 14, hh = Math.abs(b.y - c.y) + 14
  return { x: c.x - hw, y: c.y - hh, w: hw * 2, h: hh * 2 }
}

/** Ziel → Rechteck auf dem Bildschirm. DOM-Ziele über data-tut, Platten/Kugel über die 3D-Kamera. */
export function resolveTarget(target: Target | undefined, arena: Arena | null): Rect | null {
  if (!target) return null
  if (typeof target === 'object') {
    const plate = arena?.state.plates[target.platte]
    return plate ? worldRect(arena, plate.x, plate.y, PLATE_SIZE.w, PLATE_SIZE.h) : null
  }
  if (target === 'kugel') {
    const b = arena?.state.thrown
    return b ? worldRect(arena, b.x, b.y, 70, 70) : null
  }
  const el = document.querySelector(`[data-tut="${target}"]`)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return r.width > 0 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null
}

/** Weg der Geister-Hand: Ziehen startet am Abwurf und zeigt vom Ziel weg (Schleuder), Tippen = Mitte des Ziels. */
export function handPath(gesture: Gesture | undefined, rect: Rect | null, arena: Arena | null): HandPath | null {
  if (!gesture || !rect) return null
  const mid = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 }
  if (gesture === 'tippen') return { from: mid, to: mid }
  const field = fieldBox()
  const launch = toScreen(arena, MY_LAUNCH.x, MY_LAUNCH.y - 60)
    ?? (field ? { x: field.left + field.width / 2, y: field.top + field.height * 0.62 } : mid)
  const reach = Math.max(70, Math.min(140, (field?.height ?? 400) * 0.22))
  const aimed = rect.w < (field?.width ?? 0) * 0.6
  let dx = 0, dy = 1
  if (aimed) {
    const len = Math.hypot(launch.x - mid.x, launch.y - mid.y) || 1
    dx = (launch.x - mid.x) / len
    dy = (launch.y - mid.y) / len
  }
  return { from: launch, to: { x: launch.x + dx * reach, y: launch.y + dy * reach } }
}

/** Rechteck des Ziels, laufend nachgeführt (Größe/Drehung des Tablets, Kamera, rollende Kugel). */
export function useTargetRect(target: Target | undefined, arena: Arena | null): Rect | null {
  const [rect, setRect] = useState<Rect | null>(null)
  useEffect(() => {
    let raf = 0, last = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (t - last < 120) return
      last = t
      const next = resolveTarget(target, arena)
      setRect((prev) => (sameRect(prev, next) ? prev : next))
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [target, arena])
  return rect
}
