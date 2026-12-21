import { tileAt } from '@marivo/engine'
import { KNOT_KEYS, formatNaira, type PlayerState } from '@marivo/shared'
import { useEffect, useRef, useState } from 'react'
import { CALM } from '../app/flags'
import { play } from '../audio/sound'
import { CAM_NAMES, CAM_VIEWS, resetLook, type CamView } from '../board/look'
import { DEMO, ME, useGame } from '../store/game'
import { markSeen, seen } from '../store/save'
import { act, goHome, restartMatch } from '../store/session'
import { Figurine } from './Art'
import { DemoPanel } from './DemoPanel'
import { EndScreen } from './EndScreen'
import { KeyArt } from './KeyArt'
import { Guide } from './HowToScreen'
import { MomentCard } from './MomentCard'
import { colorOf, KEY_NAMES } from './names'
import { ChoicePrompt, RevealCard, VotePrompt } from './Prompts'
import { SoundButton } from './SoundButton'

export function Hud() {
  const { view, busy, message, detail, camView } = useGame()
  const [viewTag, setViewTag] = useState(0)
  const [menu, setMenu] = useState(false)
  const [guide, setGuide] = useState(false)
  const [firstRoll, setFirstRoll] = useState(() => !seen('roll'))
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

  /** Next camera, with its name shown for a moment. */
  const nextView = () => {
    play('tap')
    resetLook()
    useGame.setState({ camView: CAM_VIEWS[(CAM_VIEWS.indexOf(camView) + 1) % CAM_VIEWS.length]! })
    setViewTag(Date.now())
  }
  useEffect(() => {
    if (!viewTag) return
    const t = window.setTimeout(() => setViewTag(0), 2200)
    return () => window.clearTimeout(t)
  }, [viewTag])

  const roll = () => {
    play('tap')
    if (firstRoll) { markSeen('roll'); setFirstRoll(false) }
    act({ type: 'ROLL' })
  }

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
          <button type="button" className="round" aria-label="Menu" onClick={() => setMenu(true)}><Icon d="M4 7h16M4 12h16M4 17h16" /></button>
          <SoundButton />
          <button type="button" className="round" aria-label={`View: ${CAM_NAMES[camView]}. Change view`} onClick={nextView}><Icon d={VIEW_ICON[camView]} /></button>
        </div>
      </div>
      {viewTag > 0 && <p key={viewTag} className="viewtag" role="status"><b>{CAM_NAMES[camView]}</b><span>Drag to turn, pinch to zoom</span></p>}

      <div className="bottom">
        {firstRoll && myRoll && <p className="tip">Tap Roll to throw the dice</p>}
        {!iAmOut && (
          <button type="button" className="btn btn--lg roll" disabled={!myRoll} onClick={roll}>
            {myRoll && <Ring deadline={view.turn.deadlineTs} />}
            {myRoll || view.turn.playerId === ME ? 'Roll' : `${view.players.find((p) => p.id === view.turn.playerId)?.name ?? ''} is playing`}
          </button>
        )}
        <ul className="players" aria-label="Players">
          {view.players.map((p) => <PlayerCard key={p.id} p={p} current={p.id === view.turn.playerId && !view.result} />)}
        </ul>
      </div>

      <Rolled />
      <Count />
      <MomentCard />
      <RevealCard />
      <ChoicePrompt />
      <VotePrompt />
      {view.result && !busy && <EndScreen />}
      {DEMO && <DemoPanel />}
      {guide && <div className="veil veil--guide"><Guide onDone={() => setGuide(false)} last="Back to the game" /></div>}
      {menu && (
        <div className="veil">
          <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="menu-title">
            <h2 id="menu-title">Paused for a moment?</h2>
            <p>If you quit, this match is saved and you can continue it.</p>
            <div className="row">
              <button type="button" className="btn" autoFocus onClick={() => setMenu(false)}>Keep playing</button>
              <button type="button" className="btn btn--plain" onClick={() => { setMenu(false); setGuide(true) }}>How to play</button>
              <button type="button" className="btn btn--plain" onClick={() => { setMenu(false); restartMatch() }}>Restart match</button>
              <button type="button" className="btn btn--plain" onClick={goHome}>Quit</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function PlayerCard({ p, current }: { p: PlayerState; current: boolean }) {
  const flash = useGame((s) => s.cashFlash[p.id])
  const card = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (flash) flyCoins(card.current, flash.delta > 0)
  }, [flash])
  return (
    <li ref={card} data-player={p.id} className={`player${current ? ' is-current' : ''}${p.status === 'out' ? ' is-out' : ''}`} style={{ '--c': colorOf(p) } as React.CSSProperties}>
      <Figurine index={Number(p.avatarId)} face />
      <span className="player__name">{p.name}</span>
      <span className="player__cash">{p.status === 'out' ? 'Out' : formatNaira(p.cash)}</span>
      {flash && p.status === 'active' && (
        <span key={flash.id} className={`flash ${flash.delta < 0 ? 'flash--down' : 'flash--up'}`} aria-hidden="true">
          {flash.delta > 0 ? '+' : ''}{formatNaira(flash.delta)}
        </span>
      )}
      <span className="keys" role="img" aria-label={`Keys: ${p.keys.map((k) => KEY_NAMES[k]).join(', ') || 'none'}`}>
        {KNOT_KEYS.map((k) => <i key={k} data-key={k} className={p.keys.includes(k) ? 'has' : ''}><KeyArt name={k} /></i>)}
        <b>{p.keys.length}/5</b>
      </span>
    </li>
  )
}

/** What the dice show, once they stop: each die, then the total. */
function Rolled() {
  const rolled = useGame((s) => s.rolled)
  if (!rolled) return null
  const six = rolled.a === 6 && rolled.b === 6
  return (
    <div key={rolled.id} className={`rolled${six ? ' rolled--six' : ''}`} role="status">
      <Die n={rolled.a} /><b>+</b><Die n={rolled.b} /><b>=</b><strong>{rolled.a + rolled.b}</strong>
      {six && <em>Double 6! Roll again</em>}
    </div>
  )
}

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }
const Die = ({ n }: { n: number }) => (
  <span className="die" aria-label={String(n)}>{Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[n]!.includes(i) ? 'on' : ''} />)}</span>
)

/** The steps, counted out loud on screen as the piece walks. */
function Count() {
  const count = useGame((s) => s.count)
  const name = useGame((s) => s.view?.players.find((p) => p.id === s.count?.playerId)?.name)
  if (!count) return null
  return (
    <p className="count-up" aria-live="polite">
      <small>{name}</small><b key={count.n}>{count.n}</b><span>of {count.of}</span><em>{tileAt(count.tile).label}</em>
    </p>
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

/** The turn clock: a ring that empties around the seconds left. */
function Ring({ deadline }: { deadline: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const left = Math.max(0, (deadline - now) / 1000)
  return (
    <span className={`ring${left <= 6 ? ' ring--low' : ''}`} style={{ '--p': Math.min(1, left / 25) } as React.CSSProperties} aria-label={`${Math.ceil(left)} seconds left`}>{Math.ceil(left)}</span>
  )
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

/** Gold discs between the middle of the board and a player. Plain shapes, not real money. */
function flyCoins(card: HTMLElement | null, toPlayer: boolean): void {
  if (CALM || !card?.animate) return
  const box = card.getBoundingClientRect()
  const x = innerWidth / 2 - box.left - box.width / 2
  const y = innerHeight * 0.42 - box.top
  for (let i = 0; i < 7; i++) {
    const coin = document.createElement('i')
    coin.className = 'coin'
    card.append(coin)
    const far = `translate(${x + (Math.random() - 0.5) * 120}px, ${y + (Math.random() - 0.5) * 90}px) scale(1.2)`
    const near = 'translate(0, 0) scale(.5)'
    const run = coin.animate(
      [{ transform: toPlayer ? far : near, opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.85 }, { transform: toPlayer ? near : far, opacity: 0 }],
      { duration: 620, delay: i * 55, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'both' },
    )
    run.onfinish = run.oncancel = () => coin.remove()
  }
}

/** Follow: a target. My seat: a chair. Whole board: a square inside a square. */
const VIEW_ICON: Record<CamView, string> = {
  follow: 'M12 4v3M12 17v3M4 12h3M17 12h3M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
  seat: 'M7 3v17M7 13h10v7M7 9h4',
  board: 'M4 4h16v16H4zM9 9h6v6H9z',
}
