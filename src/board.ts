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

function balances(s: State) {
  return box(
    accounts
      .map((a, i) => {
        const stock = s.stock[i]!,
          floor = s.c.floor[i]!
        return box(
          `${sprite(i)}<span>${a}</span><strong>${stock}</strong><span>${signed(s.income[i]!)}/yr</span>
  <div class="bar"><i style="width:${(100 * stock) / 18}%"></i></div>Min ${floor}`,
          'account' + (stock < floor ? ' risk' : ''),
        )
      })
      .join(''),
    'balances',
  )
}
export function board(s: State, target?: number) {
  const [j, n] = s.c.crises[s.t - 1]!,
    old = expiring(s)
  const crisis = box(
    sprite(6) +
      between('<h3>' + accounts[j] + ' crisis</h3>', cap('−' + n)) +
      (old
        ? small('Expires · ' + bills[old]![0]) + small('Income shift · ' + reversed(old))
        : small('No law expires this year.')),
    'callout',
  )
  const laws = legal(s)
    .map((k) => {
      const [name, v] = bills[k]!,
        tag = seal(k),
        count = s.counts[tag]!,
        effect = effects[tag]!
      const stamp = `<span class="stamp" style="color:${colors[tag]}">${accounts[tag]} ${count + 1}</span>`
      return option(
        k,
        sprite(tag) +
          box(
            between('<strong>' + name + '</strong>', stamp) +
              small(change(v)) +
              (count === 1 ? box('Permanent · ' + effect[0] + small(change(effect[1])), 'consequence') : ''),
            'bill',
          ),
        target,
        false,
        'law',
      )
    })
    .join('')
  return (
    box(balances(s) + crisis, 'position') +
    box(
      between(cap('Pass one law'), small('Applies for 6 years')) +
        box(laws, 'stack') +
        button('seals', sprite(7) + 'Seals & effects', '', 'full') +
        small(
          s.acts.length
            ? 'Last vote · ' + bills[s.acts.at(-1)!]![0]
            : 'The second seal of each type changes income permanently.',
        ),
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
  return { reason, details: balances(s) }
}
export function history(c: Scenario, path: number[]) {
  let state = initial(c)
  return (
    '<p>' +
    accounts.join(' / ') +
    '</p>' +
    path
      .map((k, i) => {
        const s = state
        state = apply(s, k)
        const [j, n] = c.crises[i]!,
          out = expiring(s)
        return box(
          sprite(8) +
            cap('Year ' + (i + 1)) +
            '<h3>' +
            bills[k]![0] +
            '</h3>' +
            (out ? small('Expired · ' + bills[out]![0]) : '') +
            (s.counts[seal(k)] === 1 ? small('Activated · ' + effects[seal(k)]![0]) : '') +
            small('Income · ' + state.income.map(signed).join(' / ')) +
            small('Crisis · ' + accounts[j] + ' −' + n) +
            small('Close · ' + state.stock.join(' / ')),
        )
      })
      .reverse()
      .join('')
  )
}
