import { useEffect, useRef } from 'react'
import { spinNow } from '../model/tips'
import styles from './SpinGauge.module.css'

/** Drall-Zeiger: pendelt ständig; seine Stellung beim Loslassen macht die Kurve (↺ links, ↻ rechts). */
export function SpinGauge({ active }: { active: boolean }) {
  const needle = useRef<SVGLineElement>(null)

  useEffect(() => {
    let frame = 0
    const tick = () => {
      needle.current?.setAttribute('transform', `rotate(${spinNow() * 60} 100 66)`)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className={`${styles.gauge} ${active ? styles.active : ''}`} aria-hidden>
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
      <small>DRALL</small>
    </div>
  )
}
