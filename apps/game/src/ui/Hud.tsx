import { KNOT_KEYS, formatNaira, type PlayerState } from '@marivo/shared'
import { useEffect, useState } from 'react'
import { DEMO, ME, useGame } from '../store/game'
import { act, goHome, restartMatch } from '../store/session'
import { EndScreen } from './EndScreen'
import { KeyArt } from './KeyArt'
import { colorOf, KEY_NAMES } from './names'
import { ChoicePrompt, RevealCard, VotePrompt } from './Prompts'

export function Hud() {
  const { view, busy, message, detail, speed, wholeBoard } = useGame()
  const [menu, setMenu] = useState(false)
  const myRoll = !busy && view?.turn.phase === 'awaitRoll' && view.turn.playerId === ME

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A focused button already handles the space bar itself.
      if (e.code !== 'Space' || e.repeat || e.target instanceof HTMLButtonElement) return
      e.preventDefault()
      const s = useGame.getState()
      if (s.view?.turn.phase === 'awaitRoll' && s.view.turn.playerId === ME) act({ type: 'ROLL' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!view) return null
  const iAmOut = view.players.some((p) => p.id === ME && p.status === 'out')

  return (
    <div className="hud">
      <div className="top">
        <p className="say" role="status">
          <b>{message}</b>
          {detail && <span>{detail}</span>}
        </p>
        <div className="tools">
          {DEMO && <button type="button" aria-pressed={speed === 4} onClick={() => useGame.setState({ speed: speed === 1 ? 4 : 1 })}>Fast</button>}
          <button type="button" aria-pressed={wholeBoard} onClick={() => useGame.setState({ wholeBoard: !wholeBoard })}>Whole board</button>
          <button type="button" onClick={() => setMenu(true)}>Menu</button>
        </div>
      </div>

      <div className="bottom">
        {!iAmOut && (
          <button type="button" className="btn btn--lg roll" disabled={!myRoll} onClick={() => act({ type: 'ROLL' })}>
            {myRoll && <Countdown deadline={view.turn.deadlineTs} />}
            Roll dice
          </button>
        )}
        <ul className="players" aria-label="Players">
          {view.players.map((p) => <PlayerCard key={p.id} p={p} current={p.id === view.turn.playerId && !view.result} />)}
        </ul>
      </div>

      <RevealCard />
      <ChoicePrompt />
      <VotePrompt />
      {view.result && !busy && <EndScreen />}
      {menu && (
        <div className="veil">
          <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="menu-title">
            <h2 id="menu-title">Paused for a moment?</h2>
            <p>If you go home, this match is saved and you can continue it.</p>
            <div className="row">
              <button type="button" className="btn" autoFocus onClick={() => setMenu(false)}>Keep playing</button>
              <button type="button" className="btn btn--plain" onClick={() => { setMenu(false); restartMatch() }}>Restart match</button>
              <button type="button" className="btn btn--plain" onClick={goHome}>Quit to home</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function PlayerCard({ p, current }: { p: PlayerState; current: boolean }) {
  const flash = useGame((s) => s.cashFlash[p.id])
  return (
    <li className={`player${current ? ' is-current' : ''}${p.status === 'out' ? ' is-out' : ''}`} style={{ '--c': colorOf(p) } as React.CSSProperties}>
      <span className="player__name">{p.name}</span>
      <span className="player__cash">{p.status === 'out' ? 'Out' : formatNaira(p.cash)}</span>
      {flash && p.status === 'active' && (
        <span key={flash.id} className={`flash ${flash.delta < 0 ? 'flash--down' : 'flash--up'}`} aria-hidden="true">
          {flash.delta > 0 ? '+' : ''}{formatNaira(flash.delta)}
        </span>
      )}
      <span className="keys" role="img" aria-label={`Keys: ${p.keys.map((k) => KEY_NAMES[k]).join(', ') || 'none'}`}>
        {KNOT_KEYS.map((k) => <i key={k} className={p.keys.includes(k) ? 'has' : ''}><KeyArt name={k} /></i>)}
      </span>
    </li>
  )
}

export function Countdown({ deadline }: { deadline: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  return <span className={`count${left <= 5 ? ' count--low' : ''}`} aria-label={`${left} seconds left`}>{left}</span>
}
