import { bills, effects } from './catalog.ts'

export type Action = number
export interface Scenario {
  agenda: number[][]
  crises: [number, number][]
  floor: number[]
}
export interface State {
  c: Scenario
  status: 'live' | 'won' | 'lost'
  t: number
  stock: number[]
  income: number[]
  counts: number[]
  acts: number[]
}
export function initial(c: Scenario): State {
  return {
    c,
    status: 'live',
    t: 1,
    stock: c.floor.map(() => 11),
    income: c.floor.map(() => 0),
    counts: c.floor.map(() => 0),
    acts: [],
  }
}
export function legal(s: State): Action[] {
  return s.status === 'live' ? s.c.agenda[s.t - 1]! : []
}
export function seal(k: number) {
  const changes = bills[k]![1]
  return changes.indexOf(Math.max(...changes))
}
export function expiring(s: State) {
  return s.acts[s.t - 7]
}

export function apply(s: State, k: Action): State {
  if (!legal(s).includes(k)) throw new Error('Bill unavailable')
  const tag = seal(k)
  const counts = s.counts.slice()
  counts[tag] = counts[tag]! + 1
  // The seal counter is permanent. An expiring act removes only the original income.
  const bonus = counts[tag] === 2 ? effects[tag]![1] : undefined
  const old = expiring(s)
  const expiry = old && bills[old] ? bills[old][1] : undefined
  const income = s.income.map((n, i) => n + bills[k]![1][i]! + (bonus?.[i] ?? 0) - (expiry?.[i] ?? 0))
  const [account, size] = s.c.crises[s.t - 1]!
  const stock = s.stock.map((n, i) => Math.min(18, Math.max(0, n + income[i]! - (i === account ? size : 0))))
  const final = s.t === s.c.agenda.length
  const lost = stock.some((n, i) => n === 0 || (final && n < s.c.floor[i]!))
  const status = lost ? 'lost' : final ? 'won' : 'live'
  return { ...s, status, t: status === 'live' ? s.t + 1 : s.t, income, counts, stock, acts: s.acts.concat(k) }
}
