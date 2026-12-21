import { KNOT_KEYS, formatNaira, type CardEffect, type KnotKey } from '@marivo/shared'
import { useEffect, useRef } from 'react'
import { CALM } from '../app/flags'
import { ME, useGame } from '../store/game'
import { act, skipReveal } from '../store/session'
import blessingUrl from '../../../../img/card-blessing.webp'
import wahalaUrl from '../../../../img/card-wahala.webp'
import { Countdown } from './Hud'
import { KeyArt } from './KeyArt'
import { colorOf, KEY_NAMES } from './names'

/** A drawn card or a new Knot Key. Tap anywhere to move on. */
export function RevealCard() {
  const reveal = useGame((s) => s.reveal)
  const players = useGame((s) => s.view?.players)
  if (!reveal) return null
  const name = players?.find((p) => p.id === reveal.playerId)?.name ?? ''
  if (reveal.type === 'key') return <KeyReveal key={reveal.key + reveal.playerId} name={name} playerId={reveal.playerId} knot={reveal.key} held={players?.find((p) => p.id === reveal.playerId)?.keys ?? []} />
  const { card } = reveal
  const good = card.deck === 'blessing'
  return (
    <button type="button" className={`veil veil--tap veil--${card.deck}`} onClick={skipReveal} autoFocus>
      <i className="rays" />
      <span className={`card card--${card.deck}`}>
        {/* The card's gold edge, built up in layers so that it has a real thickness as it turns */}
        {[1, 2, 3, 4, 5, 6].map((n) => <i key={n} className="card__edge" style={{ transform: `translateZ(${-n * 1.6}px)` }} />)}
        <img className="card__back" src={good ? blessingUrl : wahalaUrl} alt="" />
        <span className="card__face">
          <small>{good ? 'Blessing Time' : 'Wedding Wahala'}</small>
          <span className="card__sign">{good ? <Blessing /> : <Wahala />}</span>
          <b>{card.text}</b>
          <strong>{effectText(card.effect)}</strong>
          {card.placeholder && <em>Sample card</em>}
        </span>
      </span>
      <span className="veil__hint">{reveal.playerId === ME ? 'You' : name} drew this card</span>
      <span className="btn veil__go">Continue</span>
    </button>
  )
}

/** The biggest moment of a turn: the key fills the screen, then flies to its owner's card. */
function KeyReveal({ name, playerId, knot, held }: { name: string; playerId: string; knot: KnotKey; held: KnotKey[] }) {
  const medal = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const from = performance.now()
    const el = medal.current!
    return () => { if (performance.now() - from > 300) flyKey(el, playerId, knot) }
  }, [playerId, knot])
  const left = KNOT_KEYS.length - held.length - (held.includes(knot) ? 0 : 1)
  return (
    <button type="button" className="veil veil--tap veil--key" onClick={skipReveal} autoFocus>
      <i className="rays" />
      {!CALM && SPARKS.map((style, i) => <i key={i} className="spark" style={style} />)}
      <span className="key__top">Knot Key</span>
      <span ref={medal} className="medal"><KeyArt name={knot} /></span>
      <b className="key__name">{KEY_NAMES[knot]} secured!</b>
      <span className="key__who">{name === 'You' ? 'You have' : `${name} has`} {left === 0 ? 'all five keys' : left === 1 ? 'one key to go' : `${left} keys to go`}</span>
      <span className="btn veil__go">Continue</span>
    </button>
  )
}

const SPARKS = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2
  const far = 150 + ((i * 53) % 90)
  return { '--x': `${Math.cos(a) * far}px`, '--y': `${Math.sin(a) * far}px`, animationDelay: `${0.25 + ((i * 7) % 5) * 0.06}s` } as React.CSSProperties
})

/** From the middle of the screen to the key's own place on the player's card. */
function flyKey(medal: HTMLElement, playerId: string, knot: KnotKey): void {
  const slot = document.querySelector(`[data-player="${playerId}"] [data-key="${knot}"]`)
  if (CALM || !slot || !medal.animate) return
  const to = slot.getBoundingClientRect()
  const size = 150
  const copy = medal.cloneNode(true) as HTMLElement
  copy.className = 'medal medal--fly'
  document.body.append(copy)
  const x = innerWidth / 2 - size / 2
  const y = innerHeight * 0.44 - size / 2
  const endX = to.left + to.width / 2 - size / 2
  const endY = to.top + to.height / 2 - size / 2
  const run = copy.animate(
    [
      { transform: `translate(${x}px, ${y}px) scale(1)` },
      { transform: `translate(${(x + endX) / 2 + 40}px, ${y - 50}px) scale(.75) rotate(160deg)`, offset: 0.45 },
      { transform: `translate(${endX}px, ${endY}px) scale(${Math.max(0.12, to.width / size)}) rotate(360deg)` },
    ],
    { duration: 720, easing: 'cubic-bezier(.5, 0, .3, 1)', fill: 'both' },
  )
  run.onfinish = run.oncancel = () => copy.remove()
}

const Blessing = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#8f5a12" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    <g stroke="#e9a42c" strokeWidth="5">{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <path key={r} d="M50 6v10" transform={`rotate(${r} 50 50)`} />)}</g>
    <path d="M50 78C22 60 17 48 22 37 28 25 44 26 50 39 56 26 72 25 78 37 83 48 78 60 50 78Z" fill="#ffd058" /><path d="M30 46c0-8 5-11 10-9" fill="none" stroke="#fff6d4" strokeWidth="5" />
  </g></svg>
)
const Wahala = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#4a0d10" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    <path d="M55 48 38 72h12l-6 22 24-30H55l8-16Z" fill="#ffd058" /><path d="M26 58C8 58 6 34 24 32 26 12 54 8 60 24 78 16 94 34 84 48 82 56 76 58 70 58Z" fill="#6a55b8" /><path d="M24 44c0-7 5-9 10-8" fill="none" stroke="#b9aaf0" strokeWidth="5" />
  </g></svg>
)

function effectText(e: CardEffect): string {
  switch (e.type) {
    case 'cash': return `${e.amount < 0 ? 'Pay' : 'Collect'} ${formatNaira(Math.abs(e.amount))}`
    case 'collectEach': return `Collect ${formatNaira(e.amount)} from every player`
    case 'payEach': return `Pay every player ${formatNaira(e.amount)}`
    case 'skipTurn': return 'Miss a turn'
    case 'moveTo': return e.tile === 0 ? 'Go back to START' : 'Move'
    case 'key': return 'Knot Key'
  }
}

export function ChoicePrompt() {
  const view = useGame((s) => s.view)
  if (!view?.choice || view.turn.phase !== 'awaitChoice' || view.turn.playerId !== ME) return null
  return (
    <div className="veil">
      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="choice-title">
        <Countdown deadline={view.turn.deadlineTs} />
        <h2 id="choice-title">Love is in the air</h2>
        <p>Tell everyone who your crush is, or pay {formatNaira(view.choice.amount)}.</p>
        <div className="row">
          <button type="button" className="btn" autoFocus onClick={() => act({ type: 'CHOOSE', choice: 'do' })}>Reveal my crush</button>
          <button type="button" className="btn btn--plain" onClick={() => act({ type: 'CHOOSE', choice: 'pay' })}>Pay {formatNaira(view.choice.amount)}</button>
        </div>
      </section>
    </div>
  )
}

/** Questions for the voting spaces, by board index. */
const QUESTION: Record<number, (name: string) => string> = {
  14: (n) => `Did ${n} say who is not invited?`,
  16: () => 'Who is the best looking player?',
  19: (n) => `Did ${n} get a prayer from another player?`,
  21: (n) => `Did ${n} take a selfie with another player?`,
  30: () => 'Whose wedding is next?',
  36: (n) => `Did ${n} share a dream honeymoon destination?`,
}

export function VotePrompt() {
  const view = useGame((s) => s.view)
  if (!view?.vote || view.turn.phase !== 'awaitVote' || !view.vote.waitingFor.includes(ME)) return null
  const name = view.players.find((p) => p.id === view.turn.playerId)?.name ?? ''
  const vote = (choice: string) => act({ type: 'VOTE', choice })
  return (
    <div className="veil">
      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="vote-title">
        <Countdown deadline={view.turn.deadlineTs} />
        <h2 id="vote-title">{QUESTION[view.vote.tileIndex]?.(name) ?? 'Cast your vote'}</h2>
        <div className="row">
          {view.vote.kind === 'confirm' ? (
            <>
              <button type="button" className="btn" autoFocus onClick={() => vote('yes')}>Yes</button>
              <button type="button" className="btn btn--plain" onClick={() => vote('no')}>No</button>
            </>
          ) : (
            view.players.filter((p) => p.id !== ME && p.status === 'active').map((p) => (
              <button key={p.id} type="button" className="btn" style={{ background: colorOf(p) }} onClick={() => vote(p.id)}>{p.name}</button>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
