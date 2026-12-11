import { useState } from 'react'
import type { User } from '../../../../core/types'
import { TopBar } from '../../../../components/organisms/TopBar'
import { PageLayout } from '../../../../components/templates/PageLayout'
import { PRACTICE_STICKER } from '../../../../stickers/catalog'
import { giveSpecialSticker } from '../../../../stickers/give'
import type { StickerGift } from '../../../../stickers/give'
import { StickerGifts } from '../../../../stickers/StickerGifts'
import { LESSONS, lessonById } from '../lessons'
import { allDone, loadStars, nextLesson, saveStars, withStar } from '../progress'
import { LessonMap } from './LessonMap'
import { LessonPlay } from './LessonPlay'

const ORDER = LESSONS.map((l) => l.id)

/**
 * Übungswiese: Lektions-Karte ↔ Lektion. Sterne je Konto; sind alle geschafft, gibt es einmal
 * den Sticker „Übungs-Meister“ fürs Album (wer ihn schon hat – mit 8/8 oder mit der alten Lektion „Erobern“ –, behält ihn: das Album vergisst nichts;
 * der alte Erobern-Stern fällt weg, Station 10 „Boccia-Finale“ leuchtet dann als nächste).
 */
export function Practice({ me, onExit }: { me: User; onExit: () => void }) {
  const [stars, setStars] = useState(() => loadStars(me.id, ORDER))
  const [current, setCurrent] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [gifts, setGifts] = useState<StickerGift[] | null>(null)
  const lesson = current ? lessonById(current) : undefined

  const star = (id: string) => {
    setStars((before) => {
      const after = withStar(before, id)
      saveStars(me.id, after)
      if (allDone(ORDER, after) && !allDone(ORDER, before)) {
        giveSpecialSticker(me.id, PRACTICE_STICKER.id).then(setGifts).catch(() => setGifts([]))
      }
      return after
    })
  }
  const open = (id: string | null) => { setCurrent(id); setAttempt((a) => a + 1) }

  if (lesson) {
    const at = ORDER.indexOf(lesson.id)
    const following = ORDER[at + 1] ?? null
    return (
      <LessonPlay key={`${lesson.id}-${attempt}`} me={me} lesson={lesson} hasNext={following !== null}
        onStar={() => star(lesson.id)} onNext={() => open(following)} onAgain={() => open(lesson.id)} onMap={() => open(null)} />
    )
  }
  return (
    <PageLayout header={<TopBar title={`🎓 Übungswiese · ${stars.length}/${ORDER.length} ⭐`} back={onExit} />}>
      {gifts !== null && <StickerGifts gifts={gifts} users={[me]} />}
      <LessonMap lessons={LESSONS} stars={stars} next={nextLesson(ORDER, stars)} onPick={open} />
    </PageLayout>
  )
}
