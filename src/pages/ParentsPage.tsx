import { useState } from 'react'
import { useApp } from '../core/AppContext'
import { GAMES } from '../games/registry'
import type { Player } from '../core/types'
import { TopBar } from '../components/organisms/TopBar'
import { ParentGate } from '../components/organisms/ParentGate'
import { PlayerEditor } from '../components/organisms/PlayerEditor'
import { QrCodePanel } from '../components/organisms/QrCodePanel'
import { Avatar } from '../components/atoms/Avatar'
import { BigButton } from '../components/atoms/BigButton'
import './pages.css'

export function ParentsPage() {
  const { players, stats, disabledGames, savePlayer, removePlayer, toggleGame, resetStats } = useApp()
  const [unlocked, setUnlocked] = useState(false)
  const [editing, setEditing] = useState<Player | 'new' | null>(null)

  if (!unlocked) {
    return (
      <main className="page">
        <TopBar title="Eltern" backTo="/" right={<span />} />
        <ParentGate onPass={() => setUnlocked(true)} />
      </main>
    )
  }

  const save = (p: Player) => {
    savePlayer({ ...p, name: p.name.trim() })
    setEditing(null)
  }

  return (
    <main className="page parents">
      <TopBar title="Eltern-Bereich" backTo="/" right={<span />} />

      <section className="parents-section">
        <h2>👫 Kinder</h2>
        <div className="parents-list">
          {players.map((p) =>
            editing !== 'new' && editing?.id === p.id ? (
              <PlayerEditor key={p.id} player={p} onSave={save} onCancel={() => setEditing(null)}
                onRemove={() => { removePlayer(p.id); setEditing(null) }} />
            ) : (
              <div key={p.id} className="parents-item">
                <Avatar player={p} size={48} />
                <div className="parents-item__main">
                  {p.name} <span className="parents-item__sub">· {p.age} Jahre</span>
                  <div className="parents-item__sub">
                    {GAMES.filter((g) => stats[p.id]?.[g.id]).map((g) => {
                      const s = stats[p.id][g.id]
                      return `${g.emoji} ${s.played}× gespielt, ${s.won}× gewonnen${s.bestEffort ? `, Rekord ${s.bestEffort} Züge` : ''}`
                    }).join(' · ') || 'Noch nicht gespielt'}
                  </div>
                </div>
                <BigButton variant="soft" onClick={() => setEditing(p)}>Bearbeiten</BigButton>
              </div>
            ),
          )}
          {editing === 'new' ? (
            <PlayerEditor onSave={save} onCancel={() => setEditing(null)} />
          ) : (
            <BigButton variant="soft" onClick={() => setEditing('new')}>＋ Kind hinzufügen</BigButton>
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
              <input type="checkbox" checked={!disabledGames.includes(g.id)} onChange={() => toggleGame(g.id)} />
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
        <p className="muted">Spielstände liegen nur auf diesem Gerät.</p>
        <BigButton variant="soft" color="#e5484d"
          onClick={() => window.confirm('Alle Sterne und Spielstände auf diesem Gerät löschen?') && resetStats()}>
          Sterne zurücksetzen
        </BigButton>
      </section>
    </main>
  )
}
