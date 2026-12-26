import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guide, line } from './content.ts'
import { initial, apply } from './rules.ts'
import { sprite } from './icons.ts'
import { buildings, resources } from './catalog.ts'
import { board, closeButton } from './board.ts'

test('draft shows the selected building, its costs and any pending loan or freight', () => {
  let s = initial(guide)
  for (const a of line) {
    const html = board(s, undefined, a)
    const list = [...html.matchAll(/<button [^>]*data-op="build".*?<\/button>/gs)]
    assert.equal(list.length, buildings.length - 1)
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
