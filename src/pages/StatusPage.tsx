import { useAuth } from '../core/AuthContext'
import { BigButton } from '../components/atoms/BigButton'
import './pages.css'

/** Laden, Server nicht erreichbar oder noch keine Konten angelegt. */
export function StatusPage({ phase }: { phase: 'loading' | 'setup' | 'offline' }) {
  const { reload } = useAuth()
  if (phase === 'loading') return <main className="page status"><span className="home__logo">🎲</span></main>
  return (
    <main className="page status">
      <span className="home__logo">{phase === 'setup' ? '🛠️' : '📡'}</span>
      <h1 className="page-title">{phase === 'setup' ? 'Fast fertig!' : 'Keine Verbindung'}</h1>
      {phase === 'setup' ? (
        <p className="status__text">
          Es gibt noch keine Konten. Kopiere <code>api/config/accounts.example.json</code> nach{' '}
          <code>api/config/accounts.json</code>, trage Namen und PINs ein und lade die Seite neu.
        </p>
      ) : (
        <p className="status__text">Der Spiele-Server antwortet gerade nicht. Ist das WLAN an?</p>
      )}
      <BigButton onClick={() => void reload()}>Nochmal versuchen</BigButton>
    </main>
  )
}
