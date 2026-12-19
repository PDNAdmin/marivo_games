import { formatNaira, type CardEffect } from '@marivo/shared'
import { ME, useGame } from '../store/game'
import { act, skipReveal } from '../store/session'
import blessingUrl from '../../../../img/card-blessing.webp'
import wahalaUrl from '../../../../img/card-wahala.webp'
import knotUrl from '../../../../img/card-knot.webp'
import { Countdown } from './Hud'
import { KeyArt } from './KeyArt'
import { colorOf, KEY_NAMES } from './names'

/** A drawn card or a new Knot Key. Tap anywhere to move on. */
export function RevealCard() {
  const reveal = useGame((s) => s.reveal)
  const players = useGame((s) => s.view?.players)
  if (!reveal) return null
  const name = players?.find((p) => p.id === reveal.playerId)?.name
  const card = reveal.type === 'card' ? reveal.card : null
  const back = reveal.type === 'key' ? knotUrl : card!.deck === 'blessing' ? blessingUrl : wahalaUrl
  return (
    <button type="button" className="veil veil--tap" onClick={skipReveal} autoFocus>
      <span className={`card card--${reveal.type === 'key' ? 'key' : card!.deck}`}>
        <img className="card__back" src={back} alt="" />
        <span className="card__face">
          {reveal.type === 'key' ? (
            <>
              <span className="card__art"><KeyArt name={reveal.key} /></span>
              <b>{KEY_NAMES[reveal.key]} secured</b>
              <span>{name} won a Knot Key</span>
            </>
          ) : (
            <>
              <small>{card!.deck === 'blessing' ? 'Blessing Time' : 'Wedding Wahala'}</small>
              <b>{card!.text}</b>
              <span>{effectText(card!.effect)}</span>
              {card!.placeholder && <em>Sample card</em>}
            </>
          )}
        </span>
      </span>
      <span className="veil__hint">{reveal.type === 'card' ? `${name} drew this. ` : ''}Tap to continue</span>
    </button>
  )
}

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
