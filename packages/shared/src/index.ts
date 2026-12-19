export * from './protocol'

export const STAGES = ['introduction', 'ceremony', 'reception', 'honeymoon'] as const
export type Stage = (typeof STAGES)[number]

export const KNOT_KEYS = ['spouse', 'ring', 'venue', 'officiant', 'holyBook'] as const
export type KnotKey = (typeof KNOT_KEYS)[number]

/** The one money formatter. Amounts are integer naira. */
export function formatNaira(amount: number): string {
  if (!Number.isInteger(amount)) throw new RangeError(`Naira must be an integer, got ${amount}`)
  return `${amount < 0 ? '-' : ''}₦${Math.abs(amount).toLocaleString('en-US')}`
}
