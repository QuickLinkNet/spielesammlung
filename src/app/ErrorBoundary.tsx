import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import styles from './ErrorBoundary.module.css'

interface State {
  failed: boolean
  /** Spiel-Datei ließ sich nicht laden (WLAN weg oder gerade neue Version eingespielt) */
  loading: boolean
}

const LOAD_ERROR = /dynamically imported module|Importing a module script failed|module script|Loading chunk/i

/** Fängt Abstürze einzelner Seiten/Spiele ab, statt eine weiße Seite zu zeigen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false, loading: false }

  static getDerivedStateFromError(error: unknown): State {
    return { failed: true, loading: LOAD_ERROR.test(String((error as Error)?.message ?? error)) }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Spielewelt-Fehler', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    if (this.state.loading) {
      return (
        <main className={styles.box}>
          <span className={styles.icon} aria-hidden>📶</span>
          <h1>Das Spiel lädt gerade nicht.</h1>
          <p>Ist das WLAN an? Dann einfach nochmal tippen.</p>
          <button type="button" className={styles.button} onClick={() => window.location.reload()}>Nochmal laden 🔄</button>
        </main>
      )
    }
    return (
      <main className={styles.box}>
        <span className={styles.icon} aria-hidden>🙈</span>
        <h1>Hoppla, da ist etwas schiefgegangen.</h1>
        <button type="button" className={styles.button} onClick={() => { window.location.hash = '#/spiele'; window.location.reload() }}>
          Zurück zu den Spielen
        </button>
      </main>
    )
  }
}
