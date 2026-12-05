import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import styles from './ErrorBoundary.module.css'

interface State {
  failed: boolean
}

/** Fängt Abstürze einzelner Seiten/Spiele ab, statt eine weiße Seite zu zeigen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Spielewelt-Fehler', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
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
