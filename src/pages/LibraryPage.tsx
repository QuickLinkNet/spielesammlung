import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../core/auth/context'
import { GAMES } from '../games/registry'
import { prefetchGames } from '../games/prefetchGames'
import { GameTile } from '../components/molecules/GameTile'
import { TopBar } from '../components/organisms/TopBar'
import { PageLayout } from '../components/templates/PageLayout'
import styles from './LibraryPage.module.css'

export function LibraryPage() {
  const { me, disabledGames } = useAuth()
  const navigate = useNavigate()
  const games = GAMES.filter((g) => !disabledGames.includes(g.id))
    // Fertige Spiele zuerst, danach "kommt bald".
    .sort((a, b) => Number(b.status === 'ready') - Number(a.status === 'ready'))
  // Im Leerlauf alle Spiele vorladen: danach öffnet jedes sofort, auch bei schwachem WLAN.
  useEffect(() => prefetchGames(), [])

  return (
    <PageLayout header={<TopBar title={`Hallo ${me?.name ?? ''}!`} />}>
      <button type="button" className={styles.album} onClick={() => navigate('/album')}>
        <span aria-hidden>📒</span> Mein Sticker-Album <span aria-hidden>✨</span>
      </button>
      {games.length === 0 ? (
        <p className={styles.empty}>Gerade sind keine Spiele freigeschaltet.</p>
      ) : (
        <div className={styles.grid}>
          {games.map((g, i) => <GameTile key={g.id} game={g} onClick={() => navigate(`/spiel/${g.id}`)} delay={i * 0.05} />)}
        </div>
      )}
    </PageLayout>
  )
}
