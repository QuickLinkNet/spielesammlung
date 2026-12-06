import { useEffect } from 'react'
import { stopSpeaking } from '../../core/speech'
import type { GameProps } from '../sdk/types'
import { LevelGame } from '../sdk/LevelGame'
import type { LevelSetupOptions } from '../sdk/LevelSetup'
import { GOALS, LEVELS, levelForAge } from './model/levels'
import type { ZooLevelId } from './model/levels'
import { ZooRound } from './modes/ZooRound'

const SETUP: LevelSetupOptions<ZooLevelId> = {
  levels: LEVELS,
  levelForAge,
  goals: GOALS,
  goalTitle: 'Wie viele Tiere sollen in den Zoo?',
  levelTitle: (name) => (name ? `Was übt ${name}?` : 'Was möchtest du üben?'),
  partnerTitle: 'Wer spielt mit?',
  startLabel: "Los geht's! 🦁",
}

export default function BuchstabenZooGame(props: GameProps) {
  // Beim Verlassen nicht weiterreden.
  useEffect(() => stopSpeaking, [])
  return <LevelGame {...props} gameId="buchstaben" title="🔤 Buchstaben-Zoo" setup={SETUP}
    renderRound={(config, controls) => <ZooRound config={config} {...controls} />} />
}
