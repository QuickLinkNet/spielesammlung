import { useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { playSound } from '../../../core/sound'
import { dragTo, keyOf, pickHand } from '../model/time'
import type { Hand, Time } from '../model/time'
import { ClockFace } from './ClockFace'
import styles from './Clock.module.css'

interface Props {
  value: Time
  /** Raster des Minutenzeigers (60 = nur der kleine Zeiger bewegt sich) */
  step: number
  minuteLabels?: boolean
  disabled?: boolean
  ghost?: Time | null
  onChange: (t: Time) => void
}

/** Uhr zum Selberdrehen: den Zeiger nehmen, der dem Finger am nächsten ist, und im Raster einrasten. */
export function DragClock({ value, step, minuteLabels, disabled, ghost, onChange }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const latest = useRef(value)
  useLayoutEffect(() => { latest.current = value }, [value])
  // Ref für die Ereignisse (schneller als ein Render), State fürs Leuchten des Zeigers
  const held = useRef<Hand | null>(null)
  const [grab, setGrab] = useState<Hand | null>(null)

  const angleOf = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    return ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360
  }
  const move = (hand: Hand, deg: number) => {
    const next = dragTo(latest.current, hand, deg, step)
    if (keyOf(next) === keyOf(latest.current)) return
    latest.current = next
    playSound('tick')
    onChange(next)
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const deg = angleOf(e)
    const hand = pickHand(latest.current, deg, step)
    held.current = hand
    setGrab(hand)
    move(hand, deg) // Tippen auf eine Zahl springt direkt dorthin
  }
  const drag = (e: PointerEvent<HTMLDivElement>) => { if (held.current) move(held.current, angleOf(e)) }
  const up = () => { held.current = null; setGrab(null) }

  return (
    <div ref={box} className={`${styles.big} ${styles.dial} ${disabled ? '' : styles.live}`}
      onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
      <ClockFace time={value} minuteLabels={minuteLabels} ghost={ghost} dragging={!!grab} active={grab} />
    </div>
  )
}
