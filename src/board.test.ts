import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cases, guide, line } from './content.ts'
import { initial, apply, legal, seal } from './rules.ts'
import { sprite } from './icons.ts'
import { accounts, bills, effects } from './catalog.ts'
import { board, result, history, reference } from './board.ts'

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

test('year seven shows the effective rates after expiry, and calendar highlights the current year', () => {
  const s = [31, 3, 4, 17, 7, 19].reduce(apply, initial(cases[0]!))
  const html = board(s)
  assert.match(html, /Expires · Open press/)
  assert.match(html, /Order<\/span><strong>1<\/strong><span>\+3\/yr/)
  assert.match(html, /Y12 ≥ 3/)
  assert.match(html, /Next ·/)
  assert.match(reference(s, s.acts), /coach"><span class="cap">Year 7/)
})

test('a loss explains the vote, income and crisis from the last opening stock', () => {
  const path = [27, 35, 3, 31, 28, 19, 17]
  const c = cases[24]!
  const lost = path.reduce(apply, initial(c))
  assert.equal(lost.status, 'lost')
  assert.match(history(c, path), /Food<\/b> 2 −1 income −5 crisis → <b>0/)
  assert.match(result(lost).details, /Food<\/b> 2 −1 income −5 crisis → <b>0/)
})

test('the royal calendar separates expired seals, the open vote and its remaining term', () => {
  let s = initial(guide)
  for (const k of line) {
    const html = board(s)
    const track = html.split('class="reign">')[1]!.split('</div>')[0]!
    assert.equal(track.match(/class="expired"/g)?.length ?? 0, Math.max(0, s.t - 6))
    assert.equal(track.match(/class="term"/g)?.length ?? 0, Math.min(5, 12 - s.t))
    assert.ok(track.includes('Year ' + s.t + ' · Vote now'))
    assert.equal(
      html.match(/class="set"/g)?.length ?? 0,
      s.counts.reduce((sum, n) => sum + Math.min(n, 2), 0),
    )
    for (const i of accounts.keys()) {
      assert.ok(html.includes('--floor:' + (100 * s.c.floor[i]!) / 18 + '%'))
    }
    s = apply(s, k)
  }
})
