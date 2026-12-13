import { useEffect, useRef, useState } from 'react'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import { cardInfo } from '../config/deck'
import type { KakaoEvent } from '../model/rules'

const NUMBERS = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf']

/** Satz zum Vorlesen – ohne Lesen spielbar. */
export function eventText(e: KakaoEvent, name: string): string {
  if (e.kind === 'kater') return e.lost?.length ? 'Oh nein! Der Kleckskater schubst die Schüssel um!' : 'Miau! Der Kleckskater! Zum Glück war die Schüssel leer.'
  if (e.kind === 'kessel') return e.added?.length ? `Ab in den Kessel! ${NUMBERS[e.added.length]} neue Zutat${e.added.length === 1 ? '' : 'en'}.` : 'Ab in den Kessel – leider nichts Neues.'
  if (e.kind === 'sieg') return `Hurra! ${name} hat den Zauber-Kakao!`
  const n = e.card ? cardInfo(e.card).name : ''
  if (e.kind === 'neu') return `${n}!`
  return name === 'Du' ? `${n} hast du schon.` : `${n} hat ${name} schon.`
}

/** Statuszeile über dem Tisch. */
export function noteText(last: KakaoEvent | null, turn: number | null, label: (seat: number) => string): string {
  const whoNext = turn === null ? '' : label(turn) === 'Du' ? 'Du bist dran!' : `${label(turn)} ist dran …`
  if (!last || turn === null) return last ? eventText(last, label(last.seat)) : whoNext
  if (last.seat === turn) return `${eventText(last, label(last.seat))} Noch eine – oder ab in den Kessel?`
  return `${eventText(last, label(last.seat))} ${whoNext}`
}

/** Ton + Stimme für jedes neue Ereignis (auch Züge der anderen). Nicht für Altes beim Öffnen. */
export function useKakaoFx(last: KakaoEvent | null, moves: number, nameOf: (seat: number) => string) {
  const seen = useRef(moves)
  const latest = useRef(nameOf)
  useEffect(() => { latest.current = nameOf })
  useEffect(() => {
    if (moves <= seen.current || !last) { seen.current = moves; return }
    seen.current = moves
    const sound = { neu: 'place', doppelt: 'pop', kater: 'whoosh', kessel: 'magic', sieg: 'win' } as const
    playSound(sound[last.kind])
    speak(eventText(last, latest.current(last.seat)))
  }, [moves, last])
}

/** Kurz nach jedem Zug nicht klicken (Karte dreht sich noch) – länger bei Kater und Kessel. */
export function useSettling(moves: number, last: KakaoEvent | null): boolean {
  const [settledAt, setSettledAt] = useState(moves)
  const long = last?.kind === 'kater' || last?.kind === 'kessel'
  useEffect(() => {
    const t = window.setTimeout(() => setSettledAt(moves), long ? 1700 : 650)
    return () => window.clearTimeout(t)
  }, [moves, long])
  return settledAt !== moves
}
