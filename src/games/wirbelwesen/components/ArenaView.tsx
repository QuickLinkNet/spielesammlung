import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/atoms/Button'
import type { ArenaDriver } from '../play/MatchController'
import { ArenaScene } from '../scene/ArenaScene'
import type { Projector } from '../scene/ArenaScene'
import styles from './ArenaView.module.css'

interface Props {
  driver: ArenaDriver
  colors: [string, string]
  onHit?: (force: number) => void
  /** bekommt die Umrechnung Welt → Leinwand-Pixel der laufenden Szene (Übungswiese: Platte hervorheben) */
  projectorRef?: { current: Projector | null }
}

/**
 * Leinwand für die 3D-Arena (unten 3D, darüber 2D fürs Zielen). Jede Szene bekommt frische Leinwände –
 * ein verlorener Grafik-Kontext (Tablet-Grafik-Reset) oder ein Zeichenfehler baut die Szene neu auf
 * (die Partie läuft weiter). Klappt das mehrmals nicht oder fehlt WebGL, gibt es einen Hinweis.
 */
const MAX_REBUILDS = 3

export function ArenaView({ driver, colors, onHit, projectorRef }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const [generation, setGeneration] = useState(0)
  const [broken, setBroken] = useState(false)
  const latest = useRef(onHit)
  const rebuilds = useRef(0)
  useEffect(() => { latest.current = onHit })
  const [c0, c1] = colors

  useEffect(() => {
    const el = host.current
    if (!el) return
    const gl = document.createElement('canvas'), fx = document.createElement('canvas')
    gl.className = styles.canvas
    fx.className = `${styles.canvas} ${styles.touch}`
    fx.setAttribute('aria-label', 'Arena – aufs Feld tippen, zurückziehen und loslassen zum Werfen')
    el.append(gl, fx)
    let retry: number | undefined
    const rebuild = () => {
      if (retry !== undefined) return
      if (++rebuilds.current > MAX_REBUILDS) { setBroken(true); return }
      retry = window.setTimeout(() => setGeneration((g) => g + 1), 400)
    }
    let scene: ArenaScene
    try {
      scene = new ArenaScene(gl, fx, driver, [c0, c1], { onHit: (f) => latest.current?.(f), onCrash: rebuild })
    } catch {
      gl.remove()
      fx.remove()
      queueMicrotask(() => setBroken(true))
      return
    }
    if (projectorRef) projectorRef.current = (x, y) => scene.project(x, y)
    const lost = (e: Event) => {
      e.preventDefault()
      rebuild()
    }
    gl.addEventListener('webglcontextlost', lost)
    return () => {
      window.clearTimeout(retry)
      gl.removeEventListener('webglcontextlost', lost)
      if (projectorRef) projectorRef.current = null
      scene.dispose()
      gl.remove()
      fx.remove()
    }
  }, [driver, c0, c1, generation, projectorRef])

  return (
    <div ref={host} className={styles.host}>
      {broken && (
        <div className={styles.broken}>
          <p>🌀 Die 3D-Arena kann auf diesem Gerät gerade nicht angezeigt werden.</p>
          <Button onClick={() => window.location.reload()}>🔄 Neu laden</Button>
        </div>
      )}
    </div>
  )
}
