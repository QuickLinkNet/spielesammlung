import { memo } from 'react'
import type { CSSProperties } from 'react'
import { handAngles } from '../model/time'
import type { Hand, Time } from '../model/time'
import styles from './ClockFace.module.css'

interface Props {
  time: Time
  /** Blaue Minuten-Zahlen außen (5, 10 … 55) als Hilfe */
  minuteLabels?: boolean
  /** Lösung: grüne Geister-Zeiger über der eingestellten Zeit */
  ghost?: Time | null
  /** Beim Ziehen keine Zeiger-Animation (folgt direkt dem Finger) */
  dragging?: boolean
  /** Gerade gegriffener Zeiger leuchtet */
  active?: Hand | null
  /** Kleine Uhr (Auswahl): nur 12 · 3 · 6 · 9 */
  mini?: boolean
}

const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1)
const TICKS = Array.from({ length: 60 }, (_, i) => i)
const at = (deg: number, r: number) => {
  const a = (deg - 90) * (Math.PI / 180)
  return { x: 100 + r * Math.cos(a), y: 100 + r * Math.sin(a) }
}

function Hands({ time, kind }: { time: Time; kind: 'real' | 'ghost' }) {
  const a = handAngles(time)
  const rot = (deg: number) => ({ '--rot': `${deg}deg` } as CSSProperties)
  return (
    <g className={kind === 'ghost' ? styles.ghost : undefined}>
      <g className={`${styles.hand} ${styles.hour}`} style={rot(a.hour)}>
        <path d="M100 112 L100 52" />
      </g>
      <g className={`${styles.hand} ${styles.minute}`} style={rot(a.minute)}>
        <path d="M100 116 L100 26" />
      </g>
    </g>
  )
}

/** Eigenes Zifferblatt: roter kurzer Stundenzeiger, blauer langer Minutenzeiger (wie bei Lernuhren). */
export const ClockFace = memo(function ClockFace({ time, minuteLabels, ghost, dragging, active, mini }: Props) {
  const box = minuteLabels && !mini ? '-18 -18 236 236' : '0 0 200 200'
  return (
    <svg viewBox={box} className={`${styles.svg} ${dragging ? styles.dragging : ''} ${active ? styles[`grab-${active}`] : ''}`}
      role="img" aria-label="Uhr">
      <circle cx="100" cy="100" r="97" className={styles.rim} />
      <circle cx="100" cy="100" r="88" className={styles.face} />
      {!mini && TICKS.map((i) => {
        const big = i % 5 === 0
        const p1 = at(i * 6, big ? 78 : 82)
        const p2 = at(i * 6, 86)
        return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className={big ? styles.tickBig : styles.tick} />
      })}
      {NUMBERS.filter((n) => !mini || n % 3 === 0).map((n) => {
        const p = at(n * 30, mini ? 68 : 64)
        return <text key={n} x={p.x} y={p.y} className={mini ? styles.numMini : styles.num}>{n}</text>
      })}
      {minuteLabels && !mini && NUMBERS.map((n) => {
        const p = at(n * 30, 106)
        return <text key={n} x={p.x} y={p.y} className={styles.minLabel}>{n === 12 ? '00' : n * 5}</text>
      })}
      <Hands time={time} kind="real" />
      {ghost && <Hands time={ghost} kind="ghost" />}
      <circle cx="100" cy="100" r="7" className={styles.cap} />
    </svg>
  )
})
