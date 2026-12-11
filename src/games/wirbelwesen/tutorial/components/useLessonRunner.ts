import { useCallback, useEffect, useState } from 'react'
import { playSound } from '../../../../core/sound'
import { speak as speakAny, stopSpeaking } from '../../../../core/speech'
import { TutorialRunner } from '../runner'
import type { Lesson, Step, StepContext, TutorialEvent } from '../types'

/** Funzel spricht etwas heller als die übrigen Spiele. */
const speak = (text: string) => speakAny(text, { pitch: 1.2 })

export type LessonPhase = 'intro' | 'play' | 'done'

export interface LessonView {
  phase: LessonPhase
  index: number
  step: Step
  /** freundlicher Tipp (nach 2 Fehlversuchen oder Pause) – null = keiner */
  tip: string | null
  /** zählt bei jedem neuen Schritt hoch (Blase springt neu herein) */
  n: number
}

/**
 * Eine Lektion für React: Runner anlegen, Sätze vorlesen (Spielewelt-Vorlese-Helfer), alle Sekunde auf Pause prüfen.
 * feed() bekommt die echten Ereignisse aus Partie bzw. Team-Wahl.
 */
export function useLessonRunner(lesson: Lesson) {
  const [runner] = useState(() => new TutorialRunner(lesson, performance.now()))
  const [view, setView] = useState<LessonView>({ phase: 'intro', index: 0, step: lesson.schritte[0], tip: null, n: 0 })

  useEffect(() => {
    speak(lesson.intro)
    const off = runner.on((s) => {
      if (s.type === 'step') {
        if (s.index > 0) playSound('right')
        speak(s.step.sagen)
        setView((v) => ({ ...v, phase: 'play', index: s.index, step: s.step, tip: null, n: v.n + 1 }))
      } else if (s.type === 'tip') {
        speak(s.text)
        setView((v) => ({ ...v, tip: s.text }))
      } else {
        playSound('levelUp')
        speak(lesson.lob)
        setView((v) => ({ ...v, phase: 'done', tip: null }))
      }
    })
    const timer = window.setInterval(() => runner.tick(performance.now()), 1000)
    return () => { off(); window.clearInterval(timer); stopSpeaking() }
  }, [runner, lesson])

  const begin = useCallback(() => runner.begin(performance.now()), [runner])
  const feed = useCallback((e: TutorialEvent, ctx: StepContext) => { runner.handle(e, ctx, performance.now()) }, [runner])
  const touch = useCallback(() => runner.touch(performance.now()), [runner])
  /** 🔊: aktuellen Satz (oder Tipp) nochmal vorlesen */
  const repeat = useCallback(() => speak(view.tip ?? (view.phase === 'intro' ? lesson.intro : view.step.sagen)), [view, lesson])

  return { view, begin, feed, touch, repeat, steps: lesson.schritte.length }
}
