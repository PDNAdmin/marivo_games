import { DEFAULT_CONFIG, tileAt } from '@marivo/engine'
import { formatNaira } from '@marivo/shared'
import { useState, type ReactNode } from 'react'
import blessingUrl from '../../../../img/card-blessing.webp'
import wahalaUrl from '../../../../img/card-wahala.webp'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { markSeen } from '../store/save'
import { SpaceArt } from './Art'
import { KeyArt } from './KeyArt'

/** A space's name and printed instruction, straight from board.json, so the guide never disagrees with the board. */
const Space = ({ tile }: { tile: number }) => {
  const t = tileAt(tile)
  return (
    <span className="guide__space">
      <SpaceArt tile={tile} />
      <b>{t.label}</b>
      {t.instruction && <small>{t.instruction}</small>}
    </span>
  )
}

const STAGES = [['Introduction & Engagement', '#ea5297'], ['Wedding Ceremony', '#00b6ed'], ['Reception', '#75b94e'], ['Honeymoon', '#f28a3d']] as const

const CARDS: { title: string; text: ReactNode; art: ReactNode }[] = [
  {
    title: 'Roll and move',
    text: 'Tap Roll. Your piece walks the total of both dice, one space at a time, and the steps are counted on screen. Double 6 rolls again.',
    art: <span className="dice2"><i /><i /></span>,
  },
  {
    title: 'Four stages of a wedding',
    text: 'The board goes round the wedding in order. Each side is one stage, with its own colour.',
    art: <span className="guide__stages">{STAGES.map(([name, c]) => <i key={name} style={{ background: c }}>{name}</i>)}</span>,
  },
  {
    title: 'Win 5 Knot Keys',
    text: 'Venue, Holy Book and Officiant are on the corners. Your roll must end exactly on the corner to win its key: walking past does not count. Land on Put a Ring on It for the Ring. The Spouse is hidden in the Blessing Time cards.',
    art: <span className="five">{(['spouse', 'ring', 'venue', 'officiant', 'holyBook'] as const).map((k) => <KeyArt key={k} name={k} />)}</span>,
  },
  {
    title: 'Blessing or Wahala?',
    text: 'End your roll on a card space and draw. Blessing Time (green) brings gifts, and maybe a key. Wedding Wahala (red) brings trouble.',
    art: <span className="guide__cards"><img src={blessingUrl} alt="Blessing Time" /><img src={wahalaUrl} alt="Wedding Wahala" /></span>,
  },
  {
    title: 'Every space does something',
    text: 'Read the space you land on. Some cost money, some send you ahead, one makes you miss a turn.',
    art: <span className="guide__row"><Space tile={1} /><Space tile={7} /><Space tile={8} /></span>,
  },
  {
    title: 'Watch out!',
    text: 'Land here and you drop every key you have, and start collecting again.',
    art: <Space tile={43} />,
  },
  {
    title: 'How to win',
    text: `Everyone starts with ${formatNaira(DEFAULT_CONFIG.startingCash)}. Be first to all 5 Knot Keys, or the last player with money left. Your match is saved, so you can stop and come back.`,
    art: <span className="five">{(['spouse', 'ring', 'venue', 'officiant', 'holyBook'] as const).map((k) => <KeyArt key={k} name={k} />)}</span>,
  },
]

/** A short guide, page by page. Swipe or tap Next. */
export function Guide({ onDone, last = 'Choose your piece' }: { onDone: () => void; last?: string }) {
  const [at, setAt] = useState(0)
  const [from, setFrom] = useState(0)
  const go = (by: number) => {
    play('card')
    if (at + by >= CARDS.length) onDone()
    else setAt(Math.max(0, at + by))
  }
  const card = CARDS[at]!
  return (
    <div className="howto" onPointerDown={(e) => setFrom(e.clientX)} onPointerUp={(e) => { const d = e.clientX - from; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
      <section className="howto__card" key={at} aria-live="polite">
        <small className="guide__step">How to play · {at + 1} of {CARDS.length}</small>
        <div className="howto__art">{card.art}</div>
        <h1>{card.title}</h1>
        <p>{card.text}</p>
        <div className="reel__dots" aria-hidden="true">{CARDS.map((_, i) => <i key={i} className={i === at ? 'on' : ''} />)}</div>
      </section>
      <div className="howto__row">
        {at > 0 ? <button type="button" className="btn btn--quiet" onClick={() => go(-1)}>Back</button> : <button type="button" className="btn btn--quiet" onClick={onDone}>Skip</button>}
        <button type="button" className="btn btn--lg" onClick={() => go(1)}>{at === CARDS.length - 1 ? last : 'Next'}</button>
      </div>
    </div>
  )
}

export function HowToScreen() {
  return <main><Guide onDone={() => { markSeen('howto'); useGame.setState({ screen: 'pick' }) }} /></main>
}
