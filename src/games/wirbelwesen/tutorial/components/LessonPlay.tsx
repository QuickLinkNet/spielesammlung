import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from '../../../../core/types'
import { TeamPicker } from '../../components/team/TeamPicker'
import { handPath, useTargetRect } from './useTargetRect'
import type { Arena } from './useTargetRect'
import type { Lesson } from '../types'
import { CoachBubble } from './CoachBubble'
import { LessonDone } from './LessonDone'
import { LessonIntro } from './LessonIntro'
import { COACH_USER } from '../coach'
import { PracticeArena } from './PracticeArena'
import { Spotlight } from './Spotlight'
import { useLessonRunner } from './useLessonRunner'

interface Props {
  me: User
  lesson: Lesson
  /** gibt es eine nächste Lektion? (Knopf am Ende) */
  hasNext: boolean
  onStar: () => void
  onNext: () => void
  onAgain: () => void
  onMap: () => void
}

/**
 * Eine Lektion: Begrüßung → Mini-Mission im echten Spiel (Arena oder Team-Wahl) mit Funzel-Blase,
 * Hervorhebung und Geister-Hand → Stern. Weiter geht es nur mit dem echten Ereignis (useLessonRunner).
 */
export function LessonPlay({ me, lesson, hasNext, onStar, onNext, onAgain, onMap }: Props) {
  const { view, begin, feed, touch, repeat, steps } = useLessonRunner(lesson)
  const [arena, setArena] = useState<Arena | null>(null)
  const playing = view.phase === 'play'
  const rect = useTargetRect(playing ? view.step.hervorheben : undefined, arena)
  const path = handPath(view.step.zeigen, rect, arena)
  const star = useRef(onStar)
  useEffect(() => { star.current = onStar })
  useEffect(() => { if (view.phase === 'done') star.current() }, [view.phase])
  const onArena = useCallback((a: Arena) => setArena(a), [])

  const coach = playing ? (
    <>
      <Spotlight rect={rect} gesture={view.step.zeigen} path={path} tip={view.tip !== null} />
      <CoachBubble text={view.step.sagen} tip={view.tip} index={view.index} steps={steps} n={view.n} onRepeat={repeat} />
    </>
  ) : <span hidden />

  return (
    <div onPointerDown={touch}>
      {lesson.setup.scene === 'arena' ? (
        <PracticeArena me={me} setup={lesson.setup} onEvent={feed} onArena={onArena} onBack={onMap} coach={coach} />
      ) : (
        <>
          <TeamPicker me={me} owl={COACH_USER} level="leicht" initial={[]} onBack={onMap} onDone={onMap}
            onEvent={(e) => feed(e, { state: null, team: null })} />
          {coach}
        </>
      )}
      {view.phase === 'intro' && <LessonIntro lesson={lesson} onGo={begin} onRepeat={repeat} onBack={onMap} />}
      {view.phase === 'done' && <LessonDone lesson={lesson} hasNext={hasNext} onNext={onNext} onAgain={onAgain} onMap={onMap} />}
    </div>
  )
}
