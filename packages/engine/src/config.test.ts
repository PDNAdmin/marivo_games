import { expect, test } from 'vitest'
import { DEFAULT_CONFIG } from './index'

test('starting notes add up to the rulebook total', () => {
  const total = DEFAULT_CONFIG.startingNotes.reduce((sum, n) => sum + n.value * n.count, 0)
  expect(total).toBe(DEFAULT_CONFIG.startingCash)
})
