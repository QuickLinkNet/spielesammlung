import { useMemo, useState } from 'react'
import { BigButton } from '../atoms/BigButton'
import './parents.css'

/** Kleine Rechenaufgabe als Kindersicherung – kein echter Schutz, nur gegen versehentliches Tippen. */
export function ParentGate({ onPass }: { onPass: () => void }) {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)], [])
  const [answer, setAnswer] = useState('')
  const [wrong, setWrong] = useState(false)

  const check = () => {
    if (Number(answer) === a * b) onPass()
    else {
      setWrong(true)
      setAnswer('')
    }
  }

  return (
    <div className="parent-gate pop-in">
      <h2>Nur für Eltern 🔒</h2>
      <p className="muted">Wie viel ist {a} × {b}?</p>
      <input
        className="parent-gate__input"
        inputMode="numeric"
        value={answer}
        onChange={(e) => {
          setAnswer(e.target.value.replace(/\D/g, ''))
          setWrong(false)
        }}
        onKeyDown={(e) => e.key === 'Enter' && check()}
        autoFocus
      />
      {wrong && <p className="parent-gate__wrong">Das stimmt leider nicht.</p>}
      <BigButton onClick={check} disabled={!answer}>
        Weiter
      </BigButton>
    </div>
  )
}
