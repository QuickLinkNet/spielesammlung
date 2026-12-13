import type { CSSProperties } from 'react'
import { ELEMENTS, styleOf } from '../../config/elements'
import type { Block as BlockData } from '../../model/scale'
import type { Battle } from '../../model/types'
import styles from './Scale.module.css'

/** Symbol, kurzes Wort und Farbe je Klotz-Art – Zahl steht immer drauf. */
function lookOf(block: BlockData, battle: Battle): { icon: string; word: string; color: string } {
  const me = battle.fighters[block.side].unit.creature
  switch (block.kind) {
    case 'base': return { icon: '💪', word: me.name, color: '#6d64c9' }
    case 'plate': return { icon: styleOf(battle.plate.kind).icon, word: 'Platte', color: '#e0703c' }
    case 'element': return { icon: ELEMENTS[me.element].icon, word: 'Element', color: ELEMENTS[me.element].color }
    case 'first': return { icon: '🛡️', word: 'Zuerst da', color: '#4b9bd6' }
    case 'star': return { icon: '⭐', word: 'Super-Plopp', color: '#e3a81d' }
    case 'mutflamme': return { icon: '🔥', word: 'Mutflamme', color: '#e2543a' }
    case 'krone': return { icon: '🔆', word: 'Leuchtkrone', color: '#d9b627' }
    case 'buh': return { icon: '❗', word: 'Buh!', color: '#a06bd8' }
    case 'tired': return { icon: '😴', word: 'müde', color: '#7fa7c9' }
  }
}

const num = (n: number) => (n < 0 ? `−${-n}` : n > 0 ? `+${n}` : '0')

/**
 * Ein Klotz auf der Waage, Größe wächst mit dem Wert (siehe unten), die Zahl steht drauf.
 * Abzüge (amount < 0) sind Luftballons: sie hängen am Turm und ziehen die Seite hoch.
 */
export function Block({ block, battle, fresh }: { block: BlockData; battle: Battle; fresh: boolean }) {
  const look = lookOf(block, battle)
  const label = `${block.kind === 'base' ? block.amount : num(block.amount)} ${look.word}`
  if (block.amount < 0) {
    return (
      <span className={`${styles.balloon} ${fresh ? styles.rise : ''}`} style={{ '--c': look.color } as CSSProperties} aria-label={label}>
        <b>{look.icon}</b>{num(block.amount)}
      </span>
    )
  }
  // Grundkraft: Höhe wächst mit dem Wert · Boni: gleich hoch, Breite wächst mit dem Wert (+20 schmal … +100 fast ganz breit)
  const size = block.kind === 'base'
    ? { height: `max(var(--minBlock), calc(var(--u) * ${block.amount}))` }
    : { width: `${Math.min(100, 22 + block.amount * 0.6)}%` }
  return (
    <span className={`${styles.block} ${block.kind === 'base' ? styles.base : ''} ${fresh ? styles.drop : ''}`}
      style={{ ...size, '--c': look.color } as unknown as CSSProperties} aria-label={label}>
      <b>{look.icon}</b>{block.kind === 'base' ? block.amount : num(block.amount)}
    </span>
  )
}
