import assert from 'node:assert/strict'
import { test } from 'node:test'
import { guide, line, cases } from './content.ts'
import { initial, apply, receipt, type Action } from './rules.ts'
import { sprite } from './icons.ts'
import { buildings, resources } from './catalog.ts'
import { board, closeButton, cleared, edit, reference } from './board.ts'

test('draft shows the selected building, its costs and any pending loan or freight', () => {
  let s = initial(guide)
  for (const a of line) {
    const html = board(s, undefined, a)
    const list = [...html.matchAll(/<button [^>]*data-op="build".*?<\/button>/gs)]
    assert.equal(list.length, s.t === 14 ? 0 : buildings.length - 1)
    list.forEach(([card], i) => {
      const [name, price] = buildings[i + 1]!
      assert.ok(card.includes(sprite(i)))
      assert.ok(card.includes(name))
      assert.ok(card.includes('aria-pressed="' + (a[0] === i + 1) + '"'))
      if (!card.includes('Both slots'))
        price.forEach((n, j) => {
          if (n) {
            assert.ok(card.includes(sprite(j + 6)))
            assert.ok(card.includes(resources[j] + ' </span>' + n))
          }
        })
    })
    const summary = closeButton(s, a)
    assert.ok(summary.includes(a[0] ? buildings[a[0]]![0] : 'No build'))
    assert.equal(summary.includes(' loan'), !!a[3])
    assert.equal(summary.includes('Freight booked'), !!a[4])
    s = apply(s, a)
  }
})

test('advance, freight and building change the spendable balance independently of settlement', () => {
  const path: Action[] = [
    [4, 6, 2, 6, 0],
    [6, 7, 1, 6, 0],
    [6, 8, 1, 3, 0],
    [5, 9, 1, 3, 0],
  ]
  const s = path.reduce(apply, initial(cases[0]!))
  const a: Action = [1, 10, 1, 6, 2]
  assert.deepEqual(receipt(s, a), { left: [3, 1, 5], cargo: [5, 0, 0] })
  assert.deepEqual(s.stock, [3, 2, 7])
  const cancelled = edit(s, a, 'loan', 0)
  assert.deepEqual(cancelled, [0, 0, 0, 0, 0])
  assert.match(cleared(a, cancelled, 'loan'), /removed freight and Farm/)
  assert.match(reference(s, path, a), /Draft · 4 Timber → 5 Food/)
})
test('the last day displays the delivery breakdown without an unproductive build', () => {
  const s = line.slice(0, 13).reduce(apply, initial(guide))
  const html = board(s, undefined, line[13]!)
  assert.match(html, /already included in Supply/)
  assert.doesNotMatch(html, /data-op="build"/)
})
