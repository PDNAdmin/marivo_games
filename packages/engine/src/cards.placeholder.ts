/**
 * PLACEHOLDER CARDS. The text and amounts below are INVENTED.
 * The real Blessing Time and Wedding Wahala cards are not in the repo (docs/BOARD_NOTES.md, open question 1).
 * When they arrive, replace the two lists and set PLACEHOLDER to false. Nothing else needs to change
 * unless a real card does something CardEffect cannot express.
 */
import type { Card, CardEffect, DeckName } from '@marivo/shared'

const PLACEHOLDER = true

const cash = (amount: number): CardEffect => ({ type: 'cash', amount })

const BLESSING: [string, CardEffect][] = [
  ['Your uncle abroad sends something small.', cash(50_000)],
  ['Church members surprise you with a love offering.', cash(40_000)],
  ['The caterer gives you a family discount.', cash(20_000)],
  ['Your cousin DJs the party for free.', cash(30_000)],
  ['Aso-ebi sold out. You made a profit!', cash(35_000)],
  ['Your old school friends send a joint gift.', cash(25_000)],
  ['The in-laws cover the drinks.', cash(30_000)],
  ['Your boss gives you a wedding bonus.', cash(45_000)],
  ['Grandma blesses you with an envelope.', cash(15_000)],
  ['The hall refunds your deposit.', cash(25_000)],
  ['Your savings club pays out this month.', cash(40_000)],
  ['The photographer is a family friend. Money saved.', cash(20_000)],
  ['Spray time! Every player sprays you.', { type: 'collectEach', amount: 10_000 }],
  ['Your age mates contribute for you.', { type: 'collectEach', amount: 5_000 }],
  ['Everyone loves your pre-wedding photos. A sponsor pays you.', cash(30_000)],
]

const WAHALA: [string, CardEffect][] = [
  ['The generator fails. Hire another one.', cash(-60_000)],
  ['Uninvited guests finish the jollof. Order more.', cash(-70_000)],
  ['The tailor ruined the aso-ebi. Sew again.', cash(-50_000)],
  ['The cake falls on the way to the hall.', cash(-45_000)],
  ['Area boys block the road. Settle them.', cash(-20_000)],
  ['The bridal list grew overnight.', cash(-80_000)],
  ['The decorator changes the price on the day.', cash(-55_000)],
  ['The makeup artist is late. Pay for a new one.', cash(-40_000)],
  ['The hall charges you for extra time.', cash(-65_000)],
  ['You forgot the souvenirs. Rush to the market.', cash(-35_000)],
  ['The live band wants a balance nobody told you about.', cash(-75_000)],
  ['You promised every player transport money.', { type: 'payEach', amount: 10_000 }],
  ['Heavy rain. The wedding is delayed.', { type: 'skipTurn' }],
  ['The officiant is stuck in Lagos traffic.', { type: 'skipTurn' }],
  ['Wrong date on the invitation. Start the planning again.', { type: 'moveTo', tile: 0 }],
]

const build = (deck: DeckName, list: [string, CardEffect][]): Card[] =>
  list.map(([text, effect], i) => ({ id: `${deck}-${i + 1}`, deck, text, effect, placeholder: PLACEHOLDER }))

export const BLESSING_CARDS = build('blessing', BLESSING)
export const WAHALA_CARDS = build('wahala', WAHALA)

/** Real cards, per the rulebook: these two keys are hidden in the Blessing Time deck. */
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
