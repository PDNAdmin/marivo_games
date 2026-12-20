import type { KnotKey, PlayerState } from '@marivo/shared'
import holyBook from '../../../../img/holybook.webp'
import officiant from '../../../../img/officiant.webp'
import ring from '../../../../img/ring.webp'
import venue from '../../../../img/venue-2.webp'

export const KEY_NAMES: Record<KnotKey, string> = {
  spouse: 'Spouse', ring: 'Ring', venue: 'Venue', officiant: 'Officiant', holyBook: 'Holy Book',
}

/** Spouse has no picture on the website either, which draws a heart. */
export const KEY_ART: Record<KnotKey, string | null> = { spouse: null, ring, venue, officiant, holyBook }

/** The figurines, in the order of the cells in figurines3d.webp. A player's avatarId is an index into this list. */
export const PIECES: readonly { name: string; color: string; line: string }[] = [
  { name: 'Agbada Groom', color: '#FFCE3A', line: 'Arrives last, so that everyone sees the agbada.' },
  { name: 'Gele Bride', color: '#FF5FAE', line: 'Her gele took an hour. It was worth it.' },
  { name: 'Ankara Bride', color: '#2FB8FF', line: 'Danced at every rehearsal. Ready for the real thing.' },
  { name: 'Suit Groom', color: '#6FD14E', line: 'Has the rings. Has checked twice.' },
  { name: 'Cobalt Bride', color: '#FF8A3D', line: 'Cobalt from head to hem, and not one bit shy.' },
  { name: 'Teal Bride', color: '#B18CFF', line: 'Calm, graceful, and already counting the keys.' },
]

export const pieceOf = (p: PlayerState) => PIECES[Number(p.avatarId)] ?? PIECES[0]!
export const colorOf = (p: PlayerState): string => pieceOf(p).color
