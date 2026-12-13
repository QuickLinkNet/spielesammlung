import { statsApi } from '../../core/api/endpoints'
import { errorMessage } from '../../core/api/client'
import { useAuth } from '../../core/auth/context'
import { useFeedback } from '../../core/feedback/context'
import { GAMES } from '../../games/registry'
import { Button } from '../../components/atoms/Button'
import { Panel } from '../../components/molecules/Panel'
import { GameToggleList } from '../../components/organisms/GameToggleList'
import { QrCodePanel } from '../../components/organisms/QrCodePanel'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { AccountsSection } from './AccountsSection'
import { RoomsSection } from './RoomsSection'

export function AdminPage() {
  const { disabledGames, saveDisabledGames, reloadStats } = useAuth()
  const { toast, confirm } = useFeedback()

  const toggle = (id: string, visible: boolean) => {
    const next = visible ? disabledGames.filter((g) => g !== id) : [...disabledGames, id]
    saveDisabledGames(next).catch((e) => toast(errorMessage(e), 'error'))
  }

  const resetStats = async () => {
    const ok = await confirm({
      title: 'Alle Ergebnisse löschen?',
      message: 'Sterne und Rekorde aller Kinder werden endgültig gelöscht. Konten bleiben erhalten.',
      confirmLabel: 'Alles löschen',
      danger: true,
    })
    if (!ok) return
    try {
      await statsApi.reset()
      await reloadStats()
      toast('Alle Ergebnisse gelöscht')
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  return (
    <PageLayout width="narrow" header={<TopBar title="Verwaltung" back="/spiele" />}>
      <AccountsSection />
      <Panel title="🎮 Spiele anzeigen">
        <GameToggleList games={GAMES} disabled={disabledGames} onToggle={toggle} />
      </Panel>
      <RoomsSection />
      <Panel title="📱 Auf die Tablets bringen">
        <QrCodePanel />
      </Panel>
      <Panel title="🧹 Daten">
        <p>Ergebnisse liegen dauerhaft auf dem Server (SQLite).</p>
        <div><Button variant="soft" color="#e5484d" onClick={() => void resetStats()}>Alle Ergebnisse löschen</Button></div>
      </Panel>
    </PageLayout>
  )
}
