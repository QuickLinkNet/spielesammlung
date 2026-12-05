import { useNavigate } from 'react-router-dom'
import { useApp } from '../core/AppContext'
import { totalStars } from '../core/stats'
import { PlayerCard } from '../components/molecules/PlayerCard'
import './pages.css'

export function HomePage() {
  const { players, stats, selectPlayer } = useApp()
  const navigate = useNavigate()

  const choose = (id: string) => {
    selectPlayer(id)
    navigate('/spiele')
  }

  return (
    <main className="page home">
      <div className="home__hero">
        <span className="home__logo">🎲</span>
        <h1 className="page-title">Wer spielt?</h1>
      </div>
      <div className="home__players">
        {players.map((p, i) => (
          <PlayerCard key={p.id} player={p} stars={totalStars(stats, p.id)} onClick={() => choose(p.id)} delay={i * 0.08} />
        ))}
      </div>
      <button className="home__parents" onClick={() => navigate('/eltern')}>
        🔒 Eltern
      </button>
    </main>
  )
}
