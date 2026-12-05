import { useState } from 'react'
import { useAuth } from '../core/AuthContext'
import { api, ApiError } from '../core/api'
import { GAMES } from '../games/registry'
import type { User } from '../core/types'
import { TopBar } from '../components/organisms/TopBar'
import { PlayerEditor } from '../components/organisms/PlayerEditor'
import type { AccountDraft } from '../components/organisms/PlayerEditor'
import { QrCodePanel } from '../components/organisms/QrCodePanel'
import { Avatar } from '../components/atoms/Avatar'
import { BigButton } from '../components/atoms/BigButton'
import './pages.css'

function statLine(stats: ReturnType<typeof useAuth>['stats'], userId: number): string {
  return GAMES.filter((g) => stats[userId]?.[g.id]).map((g) => {
    const s = stats[userId][g.id]
    return `${g.emoji} ${s.played}× gespielt, ${s.won}× gewonnen${s.bestEffort ? `, Rekord ${s.bestEffort} Züge` : ''}`
  }).join(' · ') || 'Noch nicht gespielt'
}

export function AdminPage() {
  const { me, accounts, stats, disabledGames, reload, reloadStats, setDisabledGames } = useAuth()
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = async (fn: () => Promise<unknown>) => {
    try {
      setError(null)
      await fn()
      await reload()
      setEditing(null)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Speichern fehlgeschlagen.')
    }
  }
  const save = (d: AccountDraft) => {
    const { id, ...body } = d
    return run(() => (id ? api('PUT', `accounts/${id}`, body) : api('POST', 'accounts', body)))
  }
  const remove = (u: User) =>
    window.confirm(`Konto „${u.name}“ mit allen Ergebnissen löschen?`) && run(() => api('DELETE', `accounts/${u.id}`))
  const toggle = (id: string) =>
    void setDisabledGames(disabledGames.includes(id) ? disabledGames.filter((g) => g !== id) : [...disabledGames, id])
  const open = (u: User | 'new') => { setError(null); setEditing(u) }

  return (
    <main className="page parents">
      <TopBar title="Verwaltung" backTo="/spiele" />

      <section className="parents-section">
        <h2>👨‍👩‍👧‍👦 Konten</h2>
        <div className="parents-list">
          {accounts.map((u) =>
            editing !== 'new' && editing?.id === u.id ? (
              <PlayerEditor key={u.id} user={u} error={error} onSave={save} onCancel={() => setEditing(null)}
                onRemove={u.id === me?.id ? undefined : () => remove(u)} />
            ) : (
              <div key={u.id} className="parents-item">
                <Avatar player={u} size={48} />
                <div className="parents-item__main">
                  {u.name} <span className="parents-item__sub">· {u.role === 'admin' ? 'Eltern' : 'Kind'}{u.age ? `, ${u.age} Jahre` : ''}</span>
                  <div className="parents-item__sub">{statLine(stats, u.id)}</div>
                </div>
                <BigButton variant="soft" onClick={() => open(u)}>Bearbeiten</BigButton>
              </div>
            ),
          )}
          {editing === 'new' ? (
            <PlayerEditor error={error} onSave={save} onCancel={() => setEditing(null)} />
          ) : (
            <BigButton variant="soft" onClick={() => open('new')}>＋ Konto hinzufügen</BigButton>
          )}
        </div>
      </section>

      <section className="parents-section">
        <h2>🎮 Spiele anzeigen</h2>
        <div className="parents-list">
          {GAMES.map((g) => (
            <label key={g.id} className="parents-item">
              <span style={{ fontSize: '2rem' }}>{g.emoji}</span>
              <span className="parents-item__main">
                {g.title} <span className="parents-item__sub">· {g.status === 'ready' ? 'fertig' : 'kommt bald'}</span>
              </span>
              <input type="checkbox" checked={!disabledGames.includes(g.id)} onChange={() => toggle(g.id)} />
            </label>
          ))}
        </div>
      </section>

      <section className="parents-section">
        <h2>📱 Auf die Tablets bringen</h2>
        <QrCodePanel />
      </section>

      <section className="parents-section">
        <h2>🧹 Daten</h2>
        <p className="muted">Ergebnisse liegen dauerhaft auf dem Server (SQLite).</p>
        <BigButton variant="soft" color="#e5484d"
          onClick={() => window.confirm('Alle Ergebnisse und Sterne aller Kinder löschen?') &&
            void api('DELETE', 'stats').then(reloadStats)}>
          Alle Ergebnisse löschen
        </BigButton>
      </section>
    </main>
  )
}
