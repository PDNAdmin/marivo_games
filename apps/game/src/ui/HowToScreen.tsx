import { useState } from 'react'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { markSeen } from '../store/save'
import { SpaceArt } from './Art'
import { KeyArt } from './KeyArt'

const CARDS = [
  { title: 'Roll and move', text: 'Roll two dice and walk your piece around the board.', art: <span className="dice2"><i /><i /></span> },
  { title: 'Every space is a moment', text: 'Land on a space and something happens: blessings, wahala, or a cost.', art: <SpaceArt tile={27} /> },
  { title: 'Collect 5 Knot Keys', text: 'Win by collecting all five, or by being the last one standing.', art: <span className="five">{(['spouse', 'ring', 'venue', 'officiant', 'holyBook'] as const).map((k) => <KeyArt key={k} name={k} />)}</span> },
]

export function HowToScreen() {
  const [at, setAt] = useState(0)
  const [from, setFrom] = useState(0)
  const done = () => { markSeen('howto'); useGame.setState({ screen: 'pick' }) }
  const go = (by: number) => {
    play('card')
    if (at + by >= CARDS.length) done()
    else setAt(Math.max(0, at + by))
  }
  const card = CARDS[at]!
  return (
    <main className="howto" onPointerDown={(e) => setFrom(e.clientX)} onPointerUp={(e) => { const d = e.clientX - from; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
      <section className="howto__card" key={at} aria-live="polite">
        <div className="howto__art">{card.art}</div>
        <h1>{card.title}</h1>
        <p>{card.text}</p>
        <div className="reel__dots" aria-hidden="true">{CARDS.map((_, i) => <i key={i} className={i === at ? 'on' : ''} />)}</div>
      </section>
      <div className="howto__row">
        <button type="button" className="btn btn--quiet" onClick={done}>Skip</button>
        <button type="button" className="btn btn--lg" onClick={() => go(1)}>{at === CARDS.length - 1 ? 'Choose your piece' : 'Next'}</button>
      </div>
    </main>
  )
}
