import { sprite } from './icons.ts'
import { buildings, resources } from './catalog.ts'
import {
  apply,
  initial,
  builds,
  full,
  loans,
  market,
  due,
  fee,
  output,
  type Loan,
  type Offer,
  type State,
  type Scenario,
  type Action,
} from './rules.ts'
import { between, box, button, cap, small, table, modal } from './ui.ts'

export const labels = { journal: 'History', reference: 'Ledger', win: 'Winter secured', unitSuffix: '' }
export const progress = (s: State) => 'Day ' + s.t + ' / 14'
export const extraRules =
  '<h3>Closing a day</h3><p>You can change a loan, freight choice or building until you close the day. Changing funding clears any choice it can no longer cover. Leaving the case clears uncommitted choices.</p>'
export const blank = (): Action => [0, 0, 0, 0, 0]
const amount = (v: number[]) =>
  v
    .map((n, i) => (n ? n + ' ' + resources[i] : ''))
    .filter(Boolean)
    .join(' · ') || 'None'
const loan = ([d, r, n]: Loan) =>
  n ? n + ' ' + resources[r] + ' · repay ' + (n + fee(n)) + ' on D' + d : 'No advance'
const cost = (v: number[]) =>
  v.map((n, i) => (n ? `<span>${sprite(i + 6)}<span class="sr">${resources[i]} </span>${n}</span>` : '')).join('')
const trade = ([i, n, j, m]: Offer) => n + ' ' + resources[i] + ' → ' + m + ' ' + resources[j]
const funding = (a: Action): Loan => [a[1], a[2], a[3]]
const colors = ['#657008', '#944a18', '#106799']

export function edit(s: State, plan: Action, op: string, value: number): Action {
  const next: Action = [...plan]
  if (op === 'loan') {
    const [d, r, n] = loans(s)[value]!
    next[1] = d
    next[2] = r
    next[3] = n
  } else if (op === 'freight') next[4] = next[4] === value ? 0 : value
  else if (op === 'build') next[0] = next[0] === value ? 0 : value
  if (!builds(s, funding(next), next[4]).length) next[4] = 0
  if (!builds(s, funding(next), next[4]).includes(next[0])) next[0] = 0
  return next
}
export function advance(s: State, plan: Action, target?: Action) {
  const options = loans(s)
  modal(
    'Take an advance',
    '<p>Choose a resource and repayment date. Stock cannot exceed 14 before spending.</p>' +
      (target ? box('Choose ' + loan(funding(target)), 'coach') : button('loan', 'No advance', 0, 'full')) +
      resources
        .map((r, i) => {
          const picks = options
            .map((l, j) => {
              if (!l[2] || l[1] !== i) return ''
              const match = target && l.join() === funding(target).join()
              const cls = match ? 'cue' : l.join() === funding(plan).join() ? 'selected' : ''
              return button(
                'loan',
                'Take ' + l[2] + small('Repay ' + (l[2] + fee(l[2])) + ' on day ' + l[0]),
                j,
                cls,
                !!target && !match,
              )
            })
            .join('')
          return (
            '<h3>' +
            sprite(i + 6) +
            r +
            '</h3>' +
            (picks ? box(picks, 'grid') : small('No storage or credit available.'))
          )
        })
        .join(''),
  )
}
export function closeButton(s: State, plan: Action, target?: Action) {
  const hook = plan[0] ? buildings[plan[0]]![0] : 'No build'
  return box(
    button(
      'settle',
      box(
        '<b>' +
          hook +
          '</b>' +
          (plan[3] || plan[4]
            ? small(
                [plan[3] ? plan[3] + ' ' + resources[plan[2]] + ' loan' : '', plan[4] ? 'Freight booked' : '']
                  .filter(Boolean)
                  .join(' · '),
              )
            : ''),
        'plan',
      ) +
        '<span>Close day ' +
        s.t +
        ' →</span>',
      '',
      'primary full',
      !!target && target.join() !== plan.join(),
    ),
    'settle',
  )
}
export function board(s: State, target: Action | undefined, plan: Action) {
  const q = funding(plan),
    [build, , , , m] = plan,
    offers = s.c.offers[s.t]
  const options = builds(s, q, m),
    prod = output(s),
    debts = due(s)
  const cash = target && funding(target).join() !== q.join()
  const freight = target && !cash && target[4] !== m
  const work = target && !cash && !freight && target[0] !== build
  const stock = box(
    ['Stores', 'Stock', 'Supply', 'Need', 'Due'].map((x) => '<span>' + x + '</span>').join('') +
      resources
        .map(
          (r, i) =>
            `<b style="color:${colors[i]}">${sprite(i + 6)}${r}</b><strong>${s.stock[i]}</strong><span>+${prod[i]}</span><span>${s.c.need[s.t - 1]![i]}</span><span class="${debts[i] ? 'debt' : ''}">${debts[i]}</span>`,
        )
        .join(''),
    'stock',
  )
  const order = box(
    between(
      '<b>Day 14 · ' + s.c.need[13]!.join('/') + '</b>',
      '<span>Freight · ' + s.cargo.join('/') + '</span>',
    ) + small('Food / Timber / Power　·　Cap 14 each'),
    'callout',
  )
  const tip = target
    ? small(
        'Next · ' +
          (cash
            ? 'Take ' + loan(funding(target))
            : freight
              ? 'Book ' + trade(market(s, target[4])!)
              : work
                ? 'Build ' + buildings[target[0]]![0]
                : 'Close day ' + s.t),
      )
    : ''
  const borrow = button(
    'loans',
    between('<span>' + loan(q) + '</span>', cap(q[2] ? 'Change ›' : loans(s).length > 1 ? 'Borrow ›' : 'Closed')),
    '',
    'full ' + (cash ? 'cue' : q[2] ? 'selected' : ''),
    loans(s).length === 1 || (!!target && !cash),
  )
  const cargo = offers
    ? cap('Market · Pay now, collect on D14') +
      box(
        offers
          .map((v, i) => {
            const match = freight && target?.[4] === i + 1
            return button(
              'freight',
              trade(v),
              i + 1,
              match ? 'cue' : m === i + 1 ? 'selected' : '',
              !builds(s, q, i + 1).length || (!!target && !match),
            )
          })
          .join(''),
        'grid freight',
      )
    : ''
  const choices = buildings
    .map((b, k) => {
      if (!b) return ''
      const [name, price, gain] = b
      const match = work && target?.[0] === k
      const desc =
        sprite(k - 1) +
        '<strong>' +
        name +
        '</strong>' +
        small('+' + amount(gain) + ' / day') +
        box(full(s, k) ? 'Both slots in use' : '<span class="cost-label">Cost</span>' + cost(price), 'price')
      return button(
        'build',
        desc,
        k,
        'building ' + (match ? 'cue' : build === k ? 'selected' : ''),
        !options.includes(k) || (!!target && !match),
      )
    })
    .join('')
  return (
    box(stock + order + tip, 'position') +
    box(
      borrow +
        cargo +
        between(cap('Build one · optional'), small('Starts tomorrow')) +
        box(choices, 'grid') +
        small(
          build || m ? 'Tap a selection again to remove it.' : 'See upcoming orders and debts in the Ledger.',
        ),
      'choices',
    )
  )
}
export function reference(s: State, path: Action[]) {
  return (
    '<p>Food / Timber / Power. Town supply excludes buildings. Due includes fees. Freight arrives on day 14.</p>' +
    table(
      ['Day', 'Town', 'Need', 'Due'],
      s.c.base.map((v, i) => [
        i + 1,
        v.join('/'),
        s.c.need[i]!.join('/'),
        i + 1 < s.t ? '–' : due(s, i + 1).join('/'),
      ]),
      s.t - 1,
    ) +
    '<h3>Freight markets</h3>' +
    [5, 9, 12]
      .map(
        (d) =>
          '<p>Day ' +
          d +
          s.c.offers[d]!.map((x, i) => small((path[d - 1]?.[4] === i + 1 ? 'Booked · ' : '') + trade(x))).join(
            '',
          ) +
          '</p>',
      )
      .join('') +
    box('Booked for day 14' + small(amount(s.cargo))) +
    '<h3>Working buildings</h3>' +
    (s.built.length
      ? table(
          ['Name', 'Active', 'Daily yield'],
          s.built.map(([k, d]) => [
            buildings[k]![0],
            'D' + (d + 1) + ' to ' + (d + 10),
            amount(buildings[k]![2]),
          ]),
        )
      : small('No active buildings')) +
    '<h3>Open advances</h3>' +
    (s.debts.map((d) => '<p>' + loan(d) + '</p>').join('') || small('No outstanding debt'))
  )
}
export function result(s: State) {
  const reason =
    s.status === 'won'
      ? 'The winter order is delivered. Every debt is settled.'
      : 'Short on day ' + s.t + ' by ' + amount(s.stock.map((n) => Math.max(0, -n))) + '.'
  return {
    reason,
    details: box(
      'Closing stores' +
        small(resources.map((r, i) => r + ' ' + s.stock[i]).join(' · ')) +
        '<p>Freight booked</p>' +
        small(amount(s.cargo)),
    ),
  }
}
export function history(c: Scenario, path: Action[]) {
  let state = initial(c)
  return (
    '<p>Food / Timber / Power · Latest day first</p>' +
    path
      .map((a) => {
        const s = state
        state = apply(s, a)
        return box(
          cap('Day ' + s.t) +
            '<h3>' +
            (a[0] ? buildings[a[0]]![0] : 'No build') +
            '</h3>' +
            (a[3] ? small('Took ' + loan(funding(a))) : '') +
            (a[4] ? small('Freight · ' + trade(market(s, a[4])!)) : '') +
            small('Supply · ' + output(s).join(' / ')) +
            small('Need · ' + c.need[s.t - 1]!.join(' / ')) +
            small('Due · ' + due(s).join(' / ')) +
            small('Close · ' + state.stock.join(' / ')),
        )
      })
      .reverse()
      .join('')
  )
}
