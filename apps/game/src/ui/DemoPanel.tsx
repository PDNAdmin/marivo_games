import { BOARD } from '@marivo/engine'
import { KNOT_KEYS } from '@marivo/shared'
import { useState } from 'react'
import { useGame } from '../store/game'
import { demo } from '../store/session'
import { KEY_NAMES } from './names'

/** Presenter tools, only with ?demo=1. */
export function DemoPanel() {
  const speed = useGame((s) => s.speed)
  const [open, setOpen] = useState(false)
  const [dice, setDice] = useState<[number, number]>([6, 5])
  const [note, setNote] = useState('')
  const tell = (done: boolean, text: string) => setNote(done ? text : 'Wait for your turn')
  /** Out of the way, so the room sees the board. */
  const play = (done: boolean) => (done ? (setNote(''), setOpen(false)) : tell(false, ''))
  if (!open) return <button type="button" className="pillow demo__open" onClick={() => setOpen(true)}>Demo</button>
  return (
    <section className="demo" aria-label="Presenter tools">
      <div>
        {[0, 1].map((i) => (
          <select key={i} aria-label={`Die ${i + 1}`} value={dice[i]} onChange={(e) => setDice(i ? [dice[0], Number(e.target.value)] : [Number(e.target.value), dice[1]])}>
            {[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}
          </select>
        ))}
        <button type="button" onClick={() => play(demo.roll(...dice))}>Roll these</button>
      </div>
      <select aria-label="Land on a space" value="" onChange={(e) => play(demo.land(Number(e.target.value)))}>
        <option value="" disabled>Land on…</option>
        {BOARD.map((t) => <option key={t.index} value={t.index}>{t.index} {t.label}</option>)}
      </select>
      <select aria-label="Give me a key" value="" onChange={(e) => tell(demo.key(e.target.value), 'Key given')}>
        <option value="" disabled>Give me a key…</option>
        {KNOT_KEYS.map((k) => <option key={k} value={k}>{KEY_NAMES[k]}</option>)}
      </select>
      <div>
        <button type="button" onClick={() => play(demo.win())}>Win now</button>
        <button type="button" aria-pressed={speed === 4} onClick={() => useGame.setState({ speed: speed === 1 ? 4 : 1 })}>Fast</button>
        <button type="button" onClick={() => setOpen(false)}>Close</button>
      </div>
      <p role="status">{note}</p>
    </section>
  )
}
