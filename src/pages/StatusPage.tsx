import type { Phase } from '../core/auth/context'
import { useAuth } from '../core/auth/context'
import { Button } from '../components/atoms/Button'
import { Spinner } from '../components/atoms/Spinner'
import { PageLayout } from '../components/templates/PageLayout'
import styles from './StatusPage.module.css'

/** Laden · Server nicht erreichbar · noch keine Konten angelegt */
export function StatusPage({ phase }: { phase: Exclude<Phase, 'ready'> }) {
  const { reload } = useAuth()
  if (phase === 'loading') {
    return <PageLayout center><Spinner /></PageLayout>
  }
  const setup = phase === 'setup'
  return (
    <PageLayout center width="narrow">
      <span className={styles.icon} aria-hidden>{setup ? '🛠️' : '📡'}</span>
      <h1 className={styles.title}>{setup ? 'Fast fertig!' : 'Keine Verbindung'}</h1>
      <p className={styles.text}>
        {setup ? (
          <>Es gibt noch keine Konten. Kopiere <code>api/config/accounts.example.json</code> nach{' '}
            <code>api/config/accounts.json</code>, trage Namen und PINs ein und lade die Seite neu.</>
        ) : 'Der Spiele-Server antwortet gerade nicht. Ist das WLAN an?'}
      </p>
      <Button onClick={() => void reload()}>Nochmal versuchen</Button>
    </PageLayout>
  )
}
