import { useEffect, useRef } from 'react'
import type { ArenaDriver } from '../play/driver'
import styles from './SpinGauge.module.css'

/**
 * Drall-Zeiger: pendelt, bis jemand den Finger aufs Feld legt – dann rastet er ein (🔒) und
 * seine Stellung macht die Kurve (↺ links, ↻ rechts). Zeigt auch den Drall der Eule beim Zielen.
 */
export function SpinGauge({ driver, active }: { driver: ArenaDriver; active: boolean }) {
  const needle = useRef<SVGLineElement>(null)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const locked = driver.aim
      needle.current?.setAttribute('transform', `rotate(${(locked ? locked.spin : driver.spinNow()) * 60} 100 66)`)
      box.current?.classList.toggle(styles.locked, locked !== null)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [driver])

  return (
    <div ref={box} className={`${styles.gauge} ${active ? styles.active : ''}`} aria-hidden>
      <svg viewBox="0 0 200 74">
        <defs>
          <linearGradient id="ww-spin" x1="0" x2="1">
            <stop offset="0" stopColor="#5ad1ff" /><stop offset=".5" stopColor="#fff" /><stop offset="1" stopColor="#ff8a3d" />
          </linearGradient>
        </defs>
        <path d="M20 66 A80 80 0 0 1 180 66" fill="none" stroke="#0008" strokeWidth="18" strokeLinecap="round" />
        <path d="M20 66 A80 80 0 0 1 180 66" fill="none" stroke="url(#ww-spin)" strokeWidth="12" strokeLinecap="round" />
        <line ref={needle} x1="100" y1="66" x2="100" y2="4" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <text x="2" y="40" fill="#fff" fontSize="20" fontWeight="900">↺</text>
        <text x="182" y="40" fill="#fff" fontSize="20" fontWeight="900">↻</text>
      </svg>
      <small><span className={styles.lock}>🔒</span>DRALL</small>
    </div>
  )
}
