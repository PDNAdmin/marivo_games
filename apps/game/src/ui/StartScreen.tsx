import { useState } from 'react'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { startSolo } from '../store/session'

export function StartScreen() {
  const [bots, setBots] = useState(3)
  return (
    <main className="start">
      <img src={logoUrl} alt="MARIVO" width="118" height="46" />
      <h1>Collect 5 Knot Keys. Say “I do”.</h1>
      <fieldset>
        <legend>How many opponents?</legend>
        <div className="seg">
          {[1, 2, 3].map((n) => (
            <label key={n}>
              <input type="radio" name="bots" checked={bots === n} onChange={() => setBots(n)} />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="button" className="btn btn--lg" onClick={() => startSolo(bots)}>Start game</button>
    </main>
  )
}
