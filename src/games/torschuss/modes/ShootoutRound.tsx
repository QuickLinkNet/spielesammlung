import { useEffect, useRef } from 'react'
import { Button } from '../../../components/atoms/Button'
import { GameHud } from '../../../components/organisms/GameHud'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import { StickerGifts } from '../../../stickers/StickerGifts'
import type { RoundControls } from '../../sdk/LevelGame'
import { LevelChanges } from '../../sdk/LevelChanges'
import { useRoundEnd } from '../../sdk/useRoundEnd'
import { Pitch } from '../components/Pitch'
import { ShotBanner } from '../components/ShotBanner'
import { ShotTrack } from '../components/ShotTrack'
import { LEVELS, findLevel } from '../model/levels'
import { BALL_R, PITCH, ballAfter, ballInFlight } from '../model/pitch'
import type { BallPose } from '../model/pitch'
import { starsFor } from '../model/shot'
import type { Outcome } from '../model/shot'
import { useShootout } from '../model/useShootout'
import type { ShootoutConfig } from '../model/useShootout'
import { useSwipeShot } from './useSwipeShot'
import styles from './ShootoutRound.module.css'

interface Props extends RoundControls {
  config: ShootoutConfig
}

const SAY: Record<Outcome, string> = { tor: 'Tor!', gehalten: 'Gehalten!', pfosten: 'Pfosten!', daneben: 'Knapp vorbei!' }
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Eine Runde Torschuss: Ball zum Tor wischen, am Igel vorbei. */
export function ShootoutRound({ config, ...controls }: Props) {
  const game = useShootout(config)
  const users = config.players.map((p) => p.user)
  const me = users[0]
  const level = findLevel(config.players[0].level)
  const changes = useRoundEnd(users, game, controls)
  const { phase } = game
  const swipe = useSwipeShot(phase.kind === 'aim' && !game.finished, (shot) => {
    playSound('whoosh')
    game.shoot(shot)
  })

  // Ergebnis eines Schusses: einmal Ton + Stimme
  const announced = useRef(-1)
  useEffect(() => {
    if (phase.kind !== 'show' || announced.current === game.results.length) return
    announced.current = game.results.length
    const { outcome, bonus } = phase.result
    playSound(outcome === 'tor' ? (bonus ? 'levelUp' : 'right') : outcome === 'pfosten' ? 'place' : 'pop')
    speak(bonus ? 'Tor! Extra-Stern!' : SAY[outcome], { pitch: outcome === 'tor' ? 1.2 : 1 })
  }, [phase, game.results.length])

  let ball: BallPose = { x: PITCH.ballX, y: PITCH.ballY, r: BALL_R }
  if (phase.kind === 'fly') ball = ballInFlight(phase.shot, game.flight)
  else if (phase.kind === 'show') ball = ballAfter(phase.shot, phase.result.outcome, phase.result.keeperX)

  const dive = phase.kind !== 'aim' && phase.result.dived ? Math.sign(phase.result.keeperX - (phase.kind === 'fly' ? phase.from : 0)) || 1 : 0
  const tilt = dive * 55 * (phase.kind === 'fly' ? Math.min(1, game.flight * 1.6) : 1)
  const goalNow = phase.kind === 'show' && phase.result.outcome === 'tor'
  const stars = starsFor(game.goals, game.shots)

  return (
    <PageLayout width="full" header={
      <GameHud title="⚽ Torschuss" current={me} multi={false} badge={{ icon: level.icon, label: level.label }} onBack={controls.onSetup} />
    }>
      <div className={styles.arena}>
        <ShotTrack shots={game.shots} results={game.results} bonus={game.bonus} />
        <div className={styles.stage}>
          <Pitch svgRef={swipe.svgRef} keeperX={game.keeperX} keeperTilt={tilt}
            keeperHappy={phase.kind === 'show' && phase.result.outcome !== 'tor'} ball={ball}
            bonusCorner={phase.kind === 'aim' ? game.bonusCorner : null}
            netShake={goalNow && !reducedMotion() ? game.results.length : null} aim={swipe.aim} {...swipe.handlers} />
          {phase.kind === 'show' && <ShotBanner key={game.results.length} outcome={phase.result.outcome} bonus={phase.result.bonus} />}
          {phase.kind === 'aim' && game.results.length === 0 && (
            <p className={styles.hint} aria-hidden>👆 Wisch den Ball zum Tor!</p>
          )}
        </div>
      </div>
      {game.finished && (
        <GameResult winners={[me]} title={`${'⭐'.repeat(stars)} ${game.goals} ${game.goals === 1 ? 'Tor' : 'Tore'}!`}
          detail={game.bonus > 0 ? `Und ${game.bonus} Extra-${game.bonus === 1 ? 'Stern' : 'Sterne'} aus der Zielscheibe!` : 'Super geschossen!'}
          extra={<>
            <LevelChanges changes={changes} users={users} levels={LEVELS} />
            <StickerGifts gifts={controls.gifts} users={users} />
          </>}>
          <Button size="lg" color="var(--color-success)" onClick={controls.onAgain}>Nochmal ⚽</Button>
          <Button variant="soft" onClick={controls.onSetup}>⚙️ Einstellungen</Button>
          <Button variant="soft" onClick={controls.onExit}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </PageLayout>
  )
}
