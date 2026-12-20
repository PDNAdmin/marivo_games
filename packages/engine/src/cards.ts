import type { Card, CardEffect, DeckName } from '@marivo/shared'
import data from './cards.json' with { type: 'json' }

/** One line of cards.json. `todo` marks invented text: remove it once the real card is in. */
interface CardRow {
  text: string
  effect: CardEffect
  todo?: string
}

const build = (deck: DeckName, rows: CardRow[]): Card[] =>
  rows.map(({ text, effect, todo }, i) => ({ id: `${deck}-${i + 1}`, deck, text, effect, placeholder: !!todo }))

export const BLESSING_CARDS = build('blessing', data.blessing as CardRow[])
export const WAHALA_CARDS = build('wahala', data.wahala as CardRow[])

/** Per the rulebook, these two keys are hidden in the Blessing Time deck. How many of each: config.keyCopies */
export const SPOUSE_CARD: Card = {
  id: 'key-spouse', deck: 'blessing', text: 'Spouse Secured', effect: { type: 'key', key: 'spouse' }, placeholder: false,
}
export const RING_CARD: Card = {
  id: 'key-ring', deck: 'blessing', text: 'Ring Secured', effect: { type: 'key', key: 'ring' }, placeholder: false,
}

const BY_ID = new Map([...BLESSING_CARDS, ...WAHALA_CARDS, SPOUSE_CARD, RING_CARD].map((c) => [c.id, c]))

export function cardById(id: string): Card {
  const card = BY_ID.get(id)
  if (!card) throw new RangeError(`No card ${id}`)
  return card
}
