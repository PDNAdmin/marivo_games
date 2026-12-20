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

export type Look = 'veil' | 'fila' | 'gele' | 'redCap' | 'drum' | 'kufi'

/** The figurines. A player's avatarId is an index into this list. */
export const PIECES: readonly { name: string; color: string; skin: string; look: Look }[] = [
  { name: 'Bride', color: '#EA5297', skin: '#7A4A2B', look: 'veil' },
  { name: 'Groom', color: '#00B6ED', skin: '#5A331E', look: 'fila' },
  { name: 'Auntie', color: '#FFCE3A', skin: '#8A5433', look: 'gele' },
  { name: 'Chief', color: '#D63E43', skin: '#6B3F26', look: 'redCap' },
  { name: 'Drummer', color: '#F28A3D', skin: '#5A331E', look: 'drum' },
  { name: 'Best Man', color: '#75B94E', skin: '#7A4A2B', look: 'kufi' },
]

export const pieceOf = (p: PlayerState) => PIECES[Number(p.avatarId)] ?? PIECES[0]!
export const colorOf = (p: PlayerState): string => pieceOf(p).color
