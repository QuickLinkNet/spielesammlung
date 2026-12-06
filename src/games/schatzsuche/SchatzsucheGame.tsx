import { useEffect } from 'react'
import { stopSpeaking } from '../../core/speech'
import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { HuntRound } from './components/HuntRound'

export default function SchatzsucheGame(props: GameProps) {
  useEffect(() => stopSpeaking, [])
  return <BoardGame {...props} gameId="schatzsuche" title="🏴‍☠️ Schatzsuche" defaultOptions={null}
    setup={{ startLabel: 'Schätze verstecken! 💰' }} renderRound={(r) => <HuntRound {...r} />} />
}
