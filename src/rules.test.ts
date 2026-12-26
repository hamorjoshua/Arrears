import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guide, line } from './content.ts'
import { apply, initial, due, output, loans, full, legal } from './rules.ts'
import { edit, blank } from './board.ts'

test('construction begins tomorrow, advances include fees and a replacement can start after the last working day', () => {
  const s = initial(guide)
  const second = apply(s, line[0]!)
  assert.equal(output(second)[1], guide.base[1]![1]! + 4)
  assert.deepEqual(due(second, 6), [0, 0, 4])
  assert.deepEqual(output(second, 12), guide.base[11])
  const town = { ...second, built: second.built.concat(second.built) }
  assert.equal(full({ ...town, t: 10 }, 5), true)
  assert.equal(full({ ...town, t: 11 }, 5), false)
  assert.deepEqual(loans({ ...town, t: 12 }), [[0, 0, 0]])
})

test('a booked shipment arrives above storage capacity before winter settlement', () => {
  const s = line.slice(0, 13).reduce(apply, initial(guide))
  assert.equal(s.t, 14)
  assert.deepEqual(s.cargo, [0, 10, 0])
  assert.equal(apply(s, blank()).status, 'won')
  assert.equal(apply({ ...s, cargo: [0, 0, 0] }, blank()).status, 'lost')
})

test('withdrawn funding clears unaffordable choices and every market action is selectable', () => {
  const s = line.slice(0, 4).reduce(apply, initial(guide))
  for (const action of legal(s)) {
    const [k, d, i, n, m] = action
    const loan = loans(s).findIndex((x) => x.join() === [d, i, n].join())
    let choice = edit(s, blank(), 'loan', loan)
    if (m) choice = edit(s, choice, 'freight', m)
    if (k) choice = edit(s, choice, 'build', k)
    assert.deepEqual(choice, action)
    assert.doesNotThrow(() => apply(s, edit(s, choice, 'loan', 0)))
  }
})
