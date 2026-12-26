import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cases, id } from './content.ts'
import { initial, legal } from './rules.ts'
import { empty, key, logRun, restore } from './save.ts'

test('resume a move, restart without corrupting the log, keep case saves independent', () => {
  const data = empty()
  data.mode = 'challenge'
  const action = legal(initial(cases[0]!))[0]!
  data.records[0]!.path.push(action)
  const resume = restore(JSON.stringify(data))
  assert.deepEqual(resume, data)
  logRun(resume, 'abandoned')
  resume.records[0]!.path = []
  assert.equal(resume.records[0]!.attempts, 1)
  assert.equal(resume.records[1]!.attempts, 0)
  assert.deepEqual(restore(JSON.stringify(resume)).log[0]!.path, [action])
  assert.ok(key.startsWith(id + ':'))
})

test('corrupt or illegal commands cannot resume a case', () => {
  const d = empty()
  assert.throws(() => restore('bad json'))
  assert.throws(() => restore(JSON.stringify({ ...d, index: -1 })))
  const bad = { ...d, records: d.records.map((r) => ({ ...r, path: [-99] })) }
  assert.throws(() => restore(JSON.stringify(bad)))
})

test('legacy drafts migrate to their original case and invalid drafts cannot invalidate a save', () => {
  const data = empty()
  data.mode = 'challenge'
  data.plan = legal(initial(cases[0]!)).find((a) => a[0] > 0)!
  const migrated = restore(JSON.stringify(data))
  assert.deepEqual(migrated.records[0]!.plan, data.plan)
  assert.equal(migrated.plan, undefined)
  migrated.index = 1
  migrated.records[1]!.plan = [123, 0, 0, 0, 0]
  const again = restore(JSON.stringify(migrated))
  assert.equal(again.records[1]!.plan, undefined)
  assert.deepEqual(again.records[0]!.plan, data.plan)
})
