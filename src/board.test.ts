import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guide, line } from './content.ts'
import { initial, apply, legal, seal } from './rules.ts'
import { sprite } from './icons.ts'
import { accounts, bills, effects } from './catalog.ts'
import { board } from './board.ts'

test('ballots show the correct numbered seal, expiry and only newly triggered permanent changes', () => {
  let s = initial(guide)
  for (const k of line) {
    const html = board(s)
    const buttons = [...html.matchAll(/<button [^>]*data-op="move"[^>]*>(.*?)<\/button>/gs)].map((m) => m[1]!)
    assert.equal(buttons.length, legal(s).length)
    legal(s).forEach((id, i) => {
      const tag = seal(id),
        n = s.counts[tag]!
      const button = buttons[i]!
      assert.ok(button.includes(sprite(tag)))
      assert.ok(button.includes(bills[id]![0]))
      assert.ok(button.includes(accounts[tag] + ' ' + (n + 1)))
      assert.equal(button.includes('Permanent · ' + effects[tag]![0]), n === 1)
    })
    if (s.t > 6) assert.ok(html.includes('Expires · ' + bills[s.acts[s.t - 7]!]![0]))
    s = apply(s, k)
  }
})
