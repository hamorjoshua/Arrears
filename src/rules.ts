import { buildings, resources } from './catalog.ts'

export type Loan = [dueDay: number, resource: number, principal: number]
export type Action = [building: number, ...Loan, freight: number]
export type Offer = [pay: number, cost: number, receive: number, quantity: number]
export interface Scenario {
  initial: number[]
  base: number[][]
  offers: Record<number, Offer[]>
  need: number[][]
}
export interface State {
  c: Scenario
  status: 'live' | 'won' | 'lost'
  t: number
  stock: number[]
  cargo: number[]
  built: [id: number, day: number][]
  debts: Loan[]
  paid: number
}
export function initial(c: Scenario): State {
  return {
    c,
    status: 'live',
    t: 1,
    stock: c.initial.slice(),
    cargo: [0, 0, 0],
    built: [],
    debts: [],
    paid: 0,
  }
}
export const fee = (n: number) => Math.ceil(n / 3)
export function due(s: State, t = s.t) {
  const owed = [0, 0, 0]
  for (const [d, r, n] of s.debts) if (t === d) owed[r] = owed[r]! + n + fee(n)
  return owed
}
export function output(s: State, t = s.t) {
  const prod = s.c.base[t - 1]!.map((n, i) => n + (t === 14 ? s.cargo[i]! : 0))
  for (const [id, start] of s.built) {
    if (t > start && t <= start + 10)
      buildings[id]![2].forEach((n, i) => {
        prod[i] = prod[i]! + n
      })
  }
  return prod
}
export function loans(s: State): Loan[] {
  const result: Loan[] = [[0, 0, 0]]
  for (const term of [3, 5]) {
    const d = s.t + term
    if (d > 14) continue
    for (let j = 0; j < resources.length; j++) {
      const booked = s.debts.reduce((sum, [date, r, n]) => sum + (date === d && r === j ? n : 0), 0)
      for (const n of [3, 6]) if (n + booked <= 6 && s.stock[j]! + n <= 14) result.push([d, j, n])
    }
  }
  return result
}
export const market = (s: State, k: number) => s.c.offers[s.t]?.[k - 1]
export const full = (s: State, id: number) => s.built.filter(([k, d]) => k === id && s.t < d + 10).length >= 2
export function builds(s: State, [, r, n]: Loan, freight: number) {
  const trade = market(s, freight)
  if (freight && !trade) return []
  const held = s.stock.map((v, i) => v + (i === r ? n : 0) - (i === trade?.[0] ? trade[1] : 0))
  if (Math.min(...held) < 0) return []
  const options = [0]
  buildings.forEach((b, id) => {
    if (b && !full(s, id) && b[1].every((cost, i) => cost <= held[i]!)) options.push(id)
  })
  return options
}
export function legal(s: State): Action[] {
  if (s.status !== 'live') return []
  const markets = s.c.offers[s.t] ? [0, 1, 2] : [0]
  return loans(s).flatMap((loan) =>
    markets.flatMap((m) => builds(s, loan, m).map((k): Action => [k, ...loan, m])),
  )
}
// The receipt and settlement share the same up-front transactions. Keep
// day-14 actions replayable for historical saves from older editions.
export function receipt(s: State, action: Action) {
  const [id, , r, n, m] = action
  const cargo = s.cargo.slice()
  const trade = market(s, m)
  if (trade) cargo[trade[2]] = cargo[trade[2]]! + trade[3]
  const cost = buildings[id]?.[1] ?? [0, 0, 0]
  const left = s.stock.map((v, i) => v + (i === r ? n : 0) - cost[i]! - (i === trade?.[0] ? trade[1] : 0))
  return { left, cargo }
}
export function closing(s: State, left: number[]) {
  const prod = output(s),
    owe = due(s)
  return left.map((v, i) => Math.min(14, v + prod[i]! - owe[i]! - s.c.need[s.t - 1]![i]!))
}

export function apply(s: State, action: Action): State {
  if (
    !Array.isArray(action) ||
    action.length !== 5 ||
    !legal(s).some((a) => a.every((v, i) => v === action[i]))
  )
    throw new Error('Illegal day')
  const [id, d, r, n] = action
  const { left, cargo } = receipt(s, action)
  const stock = closing(s, left)
  const built = s.built.filter(([, b]) => b + 10 > s.t)
  if (id) built.push([id, s.t])
  const debts = s.debts.filter(([date]) => date > s.t)
  if (n) debts.push([d, r, n])
  const status = Math.min(...stock) < 0 ? 'lost' : s.t === 14 ? 'won' : 'live'
  return {
    ...s,
    status,
    t: status === 'live' ? s.t + 1 : s.t,
    stock,
    built,
    cargo,
    debts,
    paid: s.paid + fee(n),
  }
}
