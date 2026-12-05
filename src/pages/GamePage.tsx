import { Suspense } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../core/AppContext'
import { findGame } from '../games/registry'
import type { GameResult } from '../core/types'

export function GamePage() {
  const { gameId } = useParams()
  const { activePlayer, players, recordResult } = useApp()
  const navigate = useNavigate()
  const game = findGame(gameId)

  if (!activePlayer) return <Navigate to="/" replace />
  if (!game || !game.component) return <Navigate to="/spiele" replace />

  const Game = game.component
  const finish = (result: GameResult, playerIds: string[]) => recordResult(game.id, playerIds, result)

  return (
    <Suspense fallback={<div className="page page-title">Lädt …</div>}>
      <Game player={activePlayer} allPlayers={players} onFinish={finish} onExit={() => navigate('/spiele')} />
    </Suspense>
  )
}
