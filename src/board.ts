import { sprite } from './icons.ts'
import { accounts, bills, effects } from './catalog.ts'
import { apply, expiring, initial, legal, seal, type State, type Scenario } from './rules.ts'
import { between, box, button, cap, option, signed, small, modal } from './ui.ts'

export const labels = { journal: 'History', reference: 'Calendar', win: 'Charter fulfilled', unitSuffix: '' }
export const progress = (s: State) => 'Year ' + s.t + ' / 12'
const colors = ['#865407', '#315921', '#284c81', '#952d24', '#952451']
const change = (v: number[]) =>
  v
    .map((n, i) => (n ? accounts[i] + ' ' + signed(n) : ''))
    .filter(Boolean)
    .join(' · ')
const reversed = (k: number) => change(bills[k]![1].map((n) => -n))
const seals = (s?: State) =>
  effects
    .map(([label, values], i) => {
      const count = s?.counts[i] ?? 0
      return box(
        sprite(i) +
          between('<b>' + accounts[i] + ' · ' + label + '</b>', s ? cap(count + ' seals') : '') +
          small(change(values)) +
          (s ? small(count >= 2 ? 'Active' : count === 1 ? 'Next seal activates' : 'Two seals needed') : ''),
      )
    })
    .join('')
export const extraRules = '<h3>Second seals</h3>' + seals()
export function showSeals(s: State) {
  modal(
    'Lasting effects',
    box(
      sprite(5) +
        '<b>Royal seals</b>' +
        small('The second seal changes income permanently. Further seals add no lasting change.'),
    ) + seals(s),
  )
}

function crest(i: number, count: number) {
  const status =
    count >= 2 ? 'permanent effect active' : count === 1 ? 'one more to activate' : 'two to activate'
  return `<div class="crest" style="--wax:${colors[i]}" role="img" aria-label="${accounts[i]} · ${count} seals · ${status}">
    <i class="${count > 0 ? 'set' : ''}"></i>${sprite(i)}<i class="${count > 1 ? 'set' : ''}"></i>
  </div>`
}

function balances(s: State) {
  const old = s.status === 'live' ? expiring(s) : undefined
  const removed = old ? bills[old]![1] : undefined
  return box(
    accounts
      .map((a, i) => {
        const stock = s.stock[i]!,
          floor = s.c.floor[i]!
        return box(
          `${crest(i, s.counts[i]!)}<span>${a}</span><strong>${stock}</strong><span>${signed(s.income[i]! - (removed?.[i] ?? 0))}/yr</span>
  <div class="bar" style="--floor:${(100 * floor) / 18}%"><i style="width:${(100 * stock) / 18}%"></i></div>Y12 ≥ ${floor}`,
          'account' + (stock < floor ? ' risk' : ''),
        )
      })
      .join(''),
    'balances',
  )
}
// Keep one seat per settlement. A grey seal still counts toward the permanent pair.
function reign(s: State) {
  const years = s.c.agenda.map((_, i) => {
    const year = i + 1,
      id = s.acts[i],
      expired = year <= s.t - 6
    const mark = id ? sprite(seal(id)) : year === s.t ? '✦' : ''
    const state = id
      ? bills[id]![0] + (expired ? ' expired' : ' in force')
      : year === s.t
        ? 'Vote now'
        : 'Upcoming'
    return `<span class="${expired ? 'expired' : year === s.t ? 'today' : year > s.t && year < s.t + 6 ? 'term' : ''}" title="Year ${year} · ${state}">
      <i aria-hidden="true">${mark}</i>${year}<span class="sr"> · ${state}</span></span>`
  })
  return box(years.join(''), 'reign')
}

function changes(values: number[]) {
  return values
    .map((n, i) =>
      n ? `<span class="${n > 0 ? 'gain' : 'cost'}">${accounts[i]} <b>${signed(n)}</b></span>` : '',
    )
    .join('')
}

export function board(s: State, target?: number) {
  const [j, n] = s.c.crises[s.t - 1]!,
    old = expiring(s)
  const next = s.c.crises[s.t]
  const ends = s.acts[s.t - 6]
  const ahead = next
    ? small('Next · ' + accounts[next[0]] + ' −' + next[1] + (ends ? ' · ' + bills[ends]![0] + ' ends' : ''))
    : small('Final year · reach every minimum')
  const crisis = box(
    sprite(6) +
      between('<h3>' + accounts[j] + ' −' + n + ' this year only</h3>', cap('Y' + s.t)) +
      (old
        ? small('Expires · ' + bills[old]![0] + ' · Rates above updated')
        : small('Rates shown before your vote.')) +
      ahead,
    'callout',
  )
  const laws = legal(s)
    .map((k) => {
      const [name, v] = bills[k]!,
        tag = seal(k),
        count = s.counts[tag]!,
        effect = effects[tag]!
      const stamp = `<span class="stamp" style="--wax:${colors[tag]}">
        ${sprite(tag)}${accounts[tag]} ${count + 1}</span>`
      return option(
        k,
        stamp +
          '<strong>' +
          name +
          '</strong>' +
          box(changes(v), 'annual') +
          (count === 1
            ? box('<b>Permanent · ' + effect[0] + '</b>' + changes(effect[1]), 'consequence')
            : ''),
        target,
        false,
        'law',
      )
    })
    .join('')
  return (
    box(balances(s) + reign(s) + crisis, 'position') +
    box(
      between(
        box(cap('Enact one law') + small('Annual change · 6 years'), 'ballot-label'),
        button('seals', sprite(7) + 'Seals & effects'),
      ) +
        box(laws, 'ballot') +
        (s.acts.length
          ? small('Last vote · ' + bills[s.acts.at(-1)!]![0])
          : small('Zero loses now. Y12 marks your final minimum.')),
      'choices',
    )
  )
}
export function reference(s: State, _path: number[]) {
  return (
    '<p>Each law applies to six settlements. A law passed in year 1 expires before year 7.</p>' +
    s.c.agenda
      .map((a, i) => {
        const old = s.acts[i - 6],
          [j, n] = s.c.crises[i]!
        return box(
          cap('Year ' + (i + 1) + ' · ' + accounts[j] + ' −' + n) +
            (old ? small('Expires · ' + bills[old]![0] + ' (' + reversed(old) + ')') : '') +
            a
              .map(
                (k) =>
                  '<p><b>' +
                  (s.acts[i] === k ? 'Passed · ' : '') +
                  bills[k]![0] +
                  '</b>' +
                  small(change(bills[k]![1]) + ' · ' + accounts[seal(k)] + ' seal') +
                  '</p>',
              )
              .join(''),
          i === s.t - 1 ? 'coach' : 'card',
        )
      })
      .join('')
  )
}
export function result(s: State) {
  const empty = accounts.filter((_, i) => s.stock[i] === 0)
  const short = accounts.filter((_, i) => s.stock[i]! < s.c.floor[i]!)
  const reason =
    s.status === 'won'
      ? 'Twelve years passed. Every account meets the charter.'
      : empty.length
        ? 'Year ' + s.t + ' left ' + empty.join(' and ') + ' empty.'
        : short.join(' and ') + ' fell below the final minimum.'
  const previous = s.acts.slice(0, -1).reduce(apply, initial(s.c))
  const failed = accounts
    .map((_, i) => i)
    .filter((i) => !s.stock[i] || (s.t === 12 && s.stock[i]! < s.c.floor[i]!))
  const explanation = failed.length
    ? box(
        cap('Last vote · ' + bills[s.acts.at(-1)!]![0]) +
          failed
            .map(
              (i) =>
                settlement(previous, s, i) +
                small(
                  s.stock[i] ? 'Year 12 minimum · ' + s.c.floor[i] : 'Zero ends the charter immediately.',
                ),
            )
            .join(''),
      )
    : ''
  return { reason, details: explanation + balances(s) }
}
function settlement(before: State, after: State, i: number) {
  const [j, n] = before.c.crises[before.t - 1]!
  return (
    '<p><b>' +
    accounts[i] +
    '</b> ' +
    before.stock[i] +
    ' ' +
    signed(after.income[i]!) +
    ' income' +
    (i === j ? ' −' + n + ' crisis' : '') +
    ' → <b>' +
    after.stock[i] +
    '</b></p>'
  )
}
export function history(c: Scenario, path: number[]) {
  let state = initial(c)
  return (
    '<p>Opening stock, income and crisis → closing stock. Stocks are limited to 0–18.</p>' +
    path
      .map((k, i) => {
        const s = state
        state = apply(s, k)
        const out = expiring(s)
        return box(
          sprite(8) +
            cap('Year ' + (i + 1)) +
            '<h3>' +
            bills[k]![0] +
            '</h3>' +
            (out ? small('Expired · ' + bills[out]![0]) : '') +
            (s.counts[seal(k)] === 1 ? small('Activated · ' + effects[seal(k)]![0]) : '') +
            accounts.map((_, i) => settlement(s, state, i)).join(''),
        )
      })
      .reverse()
      .join('')
  )
}
