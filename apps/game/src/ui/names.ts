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

export const PLAYER_COLORS = ['#FFCE3A', '#00B6ED', '#EA5297', '#75B94E', '#F28A3D', '#D63E43']

export const colorOf = (p: PlayerState): string => PLAYER_COLORS[Number(p.avatarId) % PLAYER_COLORS.length]!
