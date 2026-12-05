import { Suspense, useCallback } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../core/auth/context'
import { useFeedback } from '../core/feedback/context'
import type { PlayerResult } from '../core/types'
import { findGame } from '../games/registry'
import { Spinner } from '../components/atoms/Spinner'
import { PageLayout } from '../components/templates/PageLayout'

export function GamePage() {
  const { gameId } = useParams()
  const { me, accounts, disabledGames, recordResult } = useAuth()
  const { toast } = useFeedback()
  const navigate = useNavigate()
  const game = findGame(gameId)

  const finish = useCallback((results: PlayerResult[], effort?: number) => {
    if (!game) return
    recordResult(game.id, results, effort).catch(() => toast('Ergebnis konnte nicht gespeichert werden.', 'error'))
  }, [game, recordResult, toast])
  const exit = useCallback(() => navigate('/spiele'), [navigate])

  if (!me || !game?.component || disabledGames.includes(game.id)) return <Navigate to="/spiele" replace />
  const Game = game.component

  return (
    <Suspense fallback={<PageLayout center><Spinner /></PageLayout>}>
      <Game me={me} accounts={accounts} onFinish={finish} onExit={exit} />
    </Suspense>
  )
}
