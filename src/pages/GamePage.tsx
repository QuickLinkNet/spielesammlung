import { Suspense } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../core/AuthContext'
import { findGame } from '../games/registry'

export function GamePage() {
  const { gameId } = useParams()
  const { me, accounts, recordResult } = useAuth()
  const navigate = useNavigate()
  const game = findGame(gameId)

  if (!me || !game || !game.component) return <Navigate to="/spiele" replace />
  const Game = game.component

  return (
    <Suspense fallback={<div className="page page-title">Lädt …</div>}>
      <Game
        me={me}
        accounts={accounts}
        onFinish={(results, effort) => void recordResult(game.id, results, effort).catch(() => undefined)}
        onExit={() => navigate('/spiele')}
      />
    </Suspense>
  )
}
