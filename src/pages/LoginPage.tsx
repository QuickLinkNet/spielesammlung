import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { totalStars, useAuth } from '../core/AuthContext'
import { ApiError } from '../core/api'
import type { User } from '../core/types'
import { PlayerCard } from '../components/molecules/PlayerCard'
import { PinPad } from '../components/organisms/PinPad'
import './pages.css'

export function LoginPage() {
  const { accounts, stats, login } = useAuth()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<User | null>(null)

  const submit = useCallback(async (pin: string) => {
    if (!selected) return null
    try {
      await login(selected.id, pin)
      navigate('/spiele')
      return null
    } catch (e) {
      return e instanceof ApiError ? e.message : 'Das hat nicht geklappt.'
    }
  }, [selected, login, navigate])

  if (selected) {
    return (
      <main className="page home">
        <PinPad user={selected} onSubmit={submit} onCancel={() => setSelected(null)} />
      </main>
    )
  }

  const kids = accounts.filter((a) => a.role === 'kind')
  const adults = accounts.filter((a) => a.role === 'admin')
  return (
    <main className="page home">
      <div className="home__hero">
        <span className="home__logo">🎲</span>
        <h1 className="page-title">Wer spielt?</h1>
      </div>
      <div className="home__players">
        {kids.map((p, i) => (
          <PlayerCard key={p.id} player={p} stars={totalStars(stats, p.id)} onClick={() => setSelected(p)} delay={i * 0.08} />
        ))}
      </div>
      {adults.length > 0 && (
        <div className="home__adults">
          {adults.map((p) => (
            <PlayerCard key={p.id} player={p} small onClick={() => setSelected(p)} />
          ))}
        </div>
      )}
    </main>
  )
}
