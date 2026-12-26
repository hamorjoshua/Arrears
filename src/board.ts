import { sprite } from './icons.ts'
import { buildings, resources } from './catalog.ts'
import {
  apply,
  closing,
  initial,
  builds,
  full,
  loans,
  market,
  due,
  fee,
  output,
  receipt,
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
  '<h3>Closing a day</h3><p>You can change a loan, freight choice or building until you close the day. Changing funding clears any choice it can no longer cover. Challenge drafts stay with their case. Left shows stores after borrowing and spending, before production. Close shows the result after production, demand and debts, up to 14. A negative number loses. Tap Plan to review or remove a purchase.</p><h3>Railway</h3><p>The train marks today. Gold stations hold markets. Red flags total the payments due that day, including your draft. Buildings stay on their construction dates while producing. D14 compares booked freight with the winter order.</p>'
export const blank = (): Action => [0, 0, 0, 0, 0]
const amount = (v: number[]) =>
  v
    .map((n, i) => (n ? n + ' ' + resources[i] : ''))
    .filter(Boolean)
    .join(' · ') || 'None'
const loan = ([d, r, n]: Loan) =>
  n ? n + ' ' + resources[r] + ' · repay ' + (n + fee(n)) + ' on D' + d : 'No advance'
const cost = (v: number[]) =>
  v
    .map((n, i) => (n ? `<span>${sprite(i + 6)}<span class="sr">${resources[i]} </span>${n}</span>` : ''))
    .join('')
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
export function cleared(before: Action, after: Action, op: string) {
  const removed = [
    op !== 'freight' && before[4] && !after[4] ? 'freight' : '',
    op !== 'build' && before[0] && !after[0] ? buildings[before[0]]![0] : '',
  ].filter(Boolean)
  return removed.length ? 'Insufficient stores · removed ' + removed.join(' and ') : ''
}

function expires(s: State, day: number) {
  return s.built
    .filter(([, d]) => d + 10 < day)
    .map(([id, d]) => buildings[id]![0] + ' D' + (d + 10))
    .join(', ')
}

export function advance(s: State, plan: Action, target?: Action) {
  const options = loans(s)
  const days = target ? [target[1]] : [...new Set(options.slice(1).map((l) => l[0]))]
  modal(
    'Take an advance',
    small('Choose one · Food / Timber / Power · opening cap 14') +
      (target ? box('Choose ' + loan(funding(target)), 'coach') : button('loan', 'No advance', 0, 'full')) +
      days
        .map((day) => {
          const ending = expires(s, day)
          return box(
            '<h3>Due day ' +
              day +
              '</h3>' +
              small('Need ' + s.c.need[day - 1]!.join('/') + ' · Already due ' + due(s, day).join('/')) +
              (ending ? small('Last output before then · ' + ending) : '') +
              box(
                options
                  .map((l, j) => {
                    if (l[0] !== day) return ''
                    const match = target && l.join() === funding(target).join()
                    if (target && !match) return ''
                    const changed = cleared(plan, edit(s, plan, 'loan', j), 'loan')
                    const cls = match ? 'cue' : l.join() === funding(plan).join() ? 'selected' : ''
                    return button(
                      'loan',
                      'Take ' +
                        l[2] +
                        ' ' +
                        resources[l[1]] +
                        small('Repay ' + (l[2] + fee(l[2])) + ' on day ' + day) +
                        (changed ? small(changed) : ''),
                      j,
                      cls,
                    )
                  })
                  .join(''),
                'grid rates',
              ),
            'credit',
          )
        })
        .join(''),
    target ? '.cue' : undefined,
  )
}

export function review(s: State, plan: Action, locked: boolean) {
  const { left, cargo } = receipt(s, plan)
  const [id, , resource, n, m] = plan
  const tradeNow = market(s, m)
  const prices = buildings[id]?.[1]
  const remove = (op: string, id: number, label: string) => (locked ? '' : button(op, label, id, 'full'))
  modal(
    'Day ' + s.t + ' plan',
    small('Before supply, demand and repayments') +
      table(
        ['Stores', 'Open', 'Loan', 'Paid', 'Left'],
        resources.map((r, i) => [
          r,
          s.stock[i]!,
          i === resource ? n : 0,
          (prices?.[i] ?? 0) + (tradeNow?.[0] === i ? tradeNow[1] : 0),
          left[i]!,
        ]),
      ) +
      (n ? box(loan(funding(plan)) + remove('loan', 0, 'Remove advance')) : '') +
      (tradeNow
        ? box(trade(tradeNow) + small('Delivery on D14') + remove('freight', m, 'Remove freight'))
        : '') +
      (id
        ? box(buildings[id]![0] + small('Cost · ' + amount(prices!)) + remove('build', id, 'Remove building'))
        : '') +
      box('Day 14 deliveries' + small(amount(cargo))) +
      small(
        'Change a selection on the board. Removing funding also clears purchases it can no longer cover.',
      ),
  )
}
export function closeButton(s: State, plan: Action, target?: Action) {
  const hook = plan[0] ? buildings[plan[0]]![0] : 'No build'
  const freight = market(s, plan[4])
  const items = [
    plan[3] ? plan[3] + ' ' + resources[plan[2]] + ' loan' : '',
    freight
      ? '<span class="sr">Freight booked · </span>D14 +' + freight[3] + ' ' + resources[freight[2]]
      : '',
  ].filter(Boolean)
  return box(
    button(
      'receipt',
      '<b>Plan › ' + hook + '</b>' + (items.length ? small(items.join(' · ')) : small('Review spending')),
      '',
      'plan',
    ) + button('settle', 'Close day ' + s.t + ' →', '', 'primary', !!target && target.join() !== plan.join()),
    'settle',
  )
}
// Each standing building sits at its construction date. Only unpaid advances lie ahead.
function railway(s: State, plan: Action, cargo: number[]) {
  const pending = plan[3] ? { ...s, debts: s.debts.concat([funding(plan)]) } : s
  const days = s.c.need
    .map((_, i) => {
      const day = i + 1
      const site = s.built.find(([, d]) => d === day)
      const bills = due(pending, day)
      const total = bills.reduce((a, b) => a + b, 0)
      const market = !!s.c.offers[day]
      const label = [
        'Day ' + day,
        day === s.t ? 'Today' : '',
        market ? 'Freight market' : '',
        site ? buildings[site[0]]![0] : '',
        total ? 'Due ' + amount(bills) : '',
      ]
        .filter(Boolean)
        .join(' · ')
      const piece =
        day === s.t
          ? '<i class="engine"></i>'
          : site
            ? sprite(site[0] - 1)
            : total
              ? `<b class="flag">${total}</b>`
              : ''
      return `<span class="station ${day === s.t ? 'today' : day < s.t ? 'past' : ''} ${market ? 'market' : ''}"
      title="${label}" aria-label="${label}" role="img">${piece}<i>${day}</i></span>`
    })
    .join('')
  const delivery = resources
    .map(
      (r, i) => `<span>${sprite(i + 6)}<span class="sr">${r} </span>${cargo[i]} / ${s.c.need[13]![i]}</span>`,
    )
    .join('')
  return box(box(days, 'rail') + box('<b>D14 freight / need</b>' + delivery, 'delivery'), 'railway')
}

export function board(s: State, target: Action | undefined, plan: Action, adjustment = '') {
  const q = funding(plan),
    [build, , , , m] = plan,
    offers = s.c.offers[s.t]
  const options = builds(s, q, m),
    prod = output(s),
    debts = due(s)
  const cash = target && funding(target).join() !== q.join()
  const freight = target && !cash && target[4] !== m
  const work = target && !cash && !freight && target[0] !== build
  const { left, cargo: booked } = receipt(s, plan)
  const close = closing(s, left)
  const stock = box(
    ['Stores', 'Open', 'Left', 'Supply', 'Need', 'Due', 'Close']
      .map((x) => '<span>' + x + '</span>')
      .join('') +
      resources
        .map((r, i) => {
          const end = close[i]!
          return `<b style="color:${colors[i]}">${sprite(i + 6)}${r}</b>
          <span class="open">${s.stock[i]}</span><strong>${left[i]}</strong>
          <span class="production">+${prod[i]}</span>
          <span>−${s.c.need[s.t - 1]![i]}</span>
          <span class="${debts[i] ? 'debt' : ''}">${debts[i] ? '−' + debts[i] : '0'}</span>
          <strong class="close${end < 0 ? ' shortage' : ''}">${end}</strong>`
        })
        .join(''),
    'stock',
  )
  const route = railway(s, plan, booked)
  if (s.t === 14) {
    return (
      box(
        route +
          stock +
          box(
            '<h3>Final delivery</h3>' + small('Freight already included in Supply · ' + amount(booked)),
            'callout',
          ),
        'position',
      ) +
      box(
        box(
          cap('Day 14 · settlement') +
            '<h3>No production days left</h3>' +
            small('Construction is closed. A new building would start tomorrow.'),
        ) +
          table(
            ['Supply', 'Town', 'Built', 'Freight'],
            resources.map((r, i) => [
              r,
              s.c.base[13]![i]!,
              prod[i]! - s.c.base[13]![i]! - booked[i]!,
              booked[i]!,
            ]),
          ) +
          small('Meet all three orders and debts. Zero left after closing is safe.'),
        'choices',
      )
    )
  }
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
    between(
      '<span>' + loan(q) + '</span>',
      cap(q[2] ? 'Change ›' : loans(s).length > 1 ? 'Borrow ›' : 'Closed'),
    ),
    '',
    'full ' + (cash ? 'cue' : q[2] ? 'selected' : ''),
    loans(s).length === 1 || (!!target && !cash),
  )
  const cargo = offers
    ? cap('Pay now → receive on D14') +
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
      const days = s.built.filter(([id]) => id === k).map(([, start]) => Math.min(14, start + 10) - s.t + 1)
      const duration = days.length
        ? '<span class="remaining">' + days.join('/') + 'd<span class="sr"> of output left</span></span>'
        : ''
      const desc =
        sprite(k - 1) +
        '<strong>' +
        name +
        duration +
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
    box(route + stock + (adjustment ? box(adjustment, 'warning') : '') + tip, 'position') +
    box(
      box(borrow + cargo, 'funds') +
        between(cap('Build one · optional'), small('Output starts tomorrow')) +
        box(choices, 'grid sites') +
        small(
          build || m ? 'Tap a selection again to remove it.' : 'Gold stations hold markets. Red flags show debt due.',
        ),
      'choices',
    )
  )
}
export function reference(s: State, path: Action[], plan: Action = blank()) {
  const committed = {
    ...s,
    cargo: receipt(s, plan).cargo,
    debts: plan[3] ? s.debts.concat([funding(plan)]) : s.debts,
  }
  if (plan[0]) committed.built = s.built.concat([[plan[0], s.t]])
  return (
    box('Food / Timber / Power · includes draft', 'ledger-key') +
    small(
      'Supply includes buildings and day 14 freight. Future rows assume no further purchases. Due includes fees.',
    ) +
    table(
      ['Day', 'Supply', 'Need', 'Due'],
      s.c.base.map((v, i) => [
        i + 1,
        i + 1 < s.t ? '–' : output(committed, i + 1).join('/'),
        s.c.need[i]!.join('/'),
        i + 1 < s.t ? '–' : due(committed, i + 1).join('/'),
      ]),
      s.t - 1,
    ) +
    '<h3>Freight markets</h3>' +
    [5, 9, 12]
      .map(
        (d) =>
          '<p>Day ' +
          d +
          s.c.offers[d]!.map((x, i) =>
            small(
              (path[d - 1]?.[4] === i + 1 ? 'Booked · ' : d === s.t && plan[4] === i + 1 ? 'Draft · ' : '') +
                trade(x),
            ),
          ).join('') +
          '</p>',
      )
      .join('') +
    box('Booked for day 14' + small(amount(committed.cargo))) +
    '<h3>Working buildings</h3>' +
    (committed.built.length
      ? table(
          ['Name', 'Active', 'Daily yield'],
          committed.built.map(([k, d]) => [
            buildings[k]![0],
            'D' + (d + 1) + ' to ' + Math.min(14, d + 10),
            amount(buildings[k]![2]),
          ]),
        )
      : small('No active buildings')) +
    '<h3>Open advances</h3>' +
    (committed.debts.map((d) => '<p>' + loan(d) + '</p>').join('') || small('No outstanding debt'))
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
            small('Open · ' + s.stock.join(' / ')) +
            small('Left after spending · ' + receipt(s, a).left.join(' / ')) +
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
