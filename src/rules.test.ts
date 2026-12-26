import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guide, line } from './content.ts'
import { apply, initial, expiring, seal } from './rules.ts'

test('the second Treasury seal persists when the orchard expires and a third Food seal adds nothing', () => {
  const sixth = line.slice(0, 6).reduce(apply, initial(guide))
  assert.equal(expiring(sixth), 29)
  assert.deepEqual(sixth.income, [-2, 2, 2, 3, 0])
  const seventh = apply(sixth, line[6]!)
  assert.deepEqual(seventh.income, [-1, 1, 2, 2, 0])
  const eighth = apply(seventh, line[7]!)
  assert.equal(eighth.counts[0], 3)
  assert.deepEqual(eighth.income, [2, 0, 2, 2, -2])
})

test('ties use the first gain and the storage ceiling applies after the crisis', () => {
  assert.equal(seal(36), 0)
  const s = initial({ ...guide, crises: [[0, 3]], agenda: [[29]], floor: [1, 1, 1, 1, 1] })
  s.stock[0] = 18
  assert.equal(apply(s, 29).stock[0], 17)
  assert.equal(s.stock[0], 18)
})

test('a positive final balance can still miss the charter', () => {
  const c = { ...guide, floor: [8, 5, 4, 7, 3] }
  const final = line.reduce(apply, initial(c))
  assert.ok(final.stock.every((n) => n > 0))
  assert.equal(final.status, 'lost')
})
