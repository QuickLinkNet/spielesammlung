import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { PITCH } from '../model/pitch'
import { shotFromSwipe, shotFromTap } from '../model/shot'
import type { Point, Shot } from '../model/shot'

/** Wischen (oder ins Tor tippen) → Schuss. Liefert die Pointer-Handler fürs SVG und die Ziellinie. */
export function useSwipeShot(enabled: boolean, onShot: (shot: Shot) => void) {
  const svgRef = useRef<SVGSVGElement>(null)
  const points = useRef<Point[] | null>(null)
  const [aim, setAim] = useState<{ x: number; y: number } | null>(null)

  const toSvg = (e: PointerEvent<SVGSVGElement>): Point | null => {
    const svg = svgRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y, t: e.timeStamp }
  }

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (!enabled) return
    const p = toSvg(e)
    if (!p) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    points.current = [p]
  }

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const list = points.current
    const p = toSvg(e)
    if (!list || !p) return
    list.push(p)
    // Nur die letzten ~250 ms zählen fürs Tempo – Zögern am Anfang macht den Schuss nicht schwach.
    while (list.length > 2 && p.t - list[0].t > 250) list.shift()
    const a = list[0]
    if (p.y < a.y - 8) setAim({ x: PITCH.ballX + (p.x - a.x) * 2.2, y: PITCH.ballY + (p.y - a.y) * 2.2 })
  }

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    const list = points.current
    points.current = null
    setAim(null)
    const p = toSvg(e)
    if (!list || !p || !enabled) return
    list.push(p)
    const a = list[0]
    const shot = Math.hypot(p.x - a.x, p.y - a.y) < 14 ? shotFromTap(p, PITCH) : shotFromSwipe(list, PITCH)
    if (shot) onShot(shot)
  }

  return { svgRef, aim, handlers: { onPointerDown, onPointerMove, onPointerUp } }
}
