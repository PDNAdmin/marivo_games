import { expect, test } from 'vitest'
import { formatNaira } from './index'

test('formats integer naira', () => {
  expect(formatNaira(710_000)).toBe('₦710,000')
  expect(formatNaira(-50_000)).toBe('-₦50,000')
  expect(formatNaira(0)).toBe('₦0')
})

test('rejects fractional money', () => {
  expect(() => formatNaira(0.5)).toThrow(RangeError)
})
