import { useNavigate } from 'react-router-dom'
import { useAuth } from '../core/AuthContext'
import { GAMES } from '../games/registry'
import { TopBar } from '../components/organisms/TopBar'
import { GameTile } from '../components/molecules/GameTile'
import './pages.css'

export function LibraryPage() {
  const { me, disabledGames } = useAuth()
  const navigate = useNavigate()

  const games = GAMES.filter((g) => !disabledGames.includes(g.id))
    // Fertige Spiele zuerst, danach "kommt bald".
    .sort((a, b) => Number(b.status === 'ready') - Number(a.status === 'ready'))

  return (
    <main className="page">
      <TopBar title={`Hallo ${me?.name}!`} />
      <div className="library__grid">
        {games.map((g, i) => (
          <GameTile key={g.id} game={g} onClick={() => navigate(`/spiel/${g.id}`)} delay={i * 0.05} />
        ))}
      </div>
    </main>
  )
}
